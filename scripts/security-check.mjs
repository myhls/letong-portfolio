import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const findings = [];
const checked = [];

const secretPattern =
  /sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN (RSA |OPENSSH |EC |DSA )?PRIVATE KEY-----/;
const publicSecretPrefix = new RegExp(`\\b(?:${"VI"}TE_|${"NEXT_"}PUBLIC_)[A-Z0-9_]*`);
const secretPathPattern =
  /(^|[/\\])(?:\.env($|\.)|[^/\\]+\.(?:pem|key|p12|pfx|crt)|secrets?\.|credentials?)/i;
const allowedExamplePath = /\.env\.example$/i;
const binaryExtensions = new Set([
  ".avif",
  ".gif",
  ".ico",
  ".jpeg",
  ".jpg",
  ".mp3",
  ".mp4",
  ".pdf",
  ".png",
  ".webm",
  ".webp",
  ".woff",
  ".woff2",
  ".zip"
]);
const skippedDirectories = new Set([".git", ".evomeme", "node_modules", "tmp", "work"]);
const scanRoots = ["site", "scripts", ".github", "content", "docs", "sources"];

function runGit(args, options = {}) {
  return execFileSync(
    "git",
    ["-c", `safe.directory=${root.replaceAll("\\", "/")}`, ...args],
    {
      cwd: root,
      encoding: "utf8",
      stdio: options.allowFailure ? ["ignore", "pipe", "ignore"] : ["ignore", "pipe", "pipe"]
    }
  ).trim();
}

function addFinding(type, location) {
  findings.push({ type, location });
}

function scanFile(filePath) {
  const extension = extname(filePath).toLowerCase();
  if (binaryExtensions.has(extension)) return;

  let stats;
  try {
    stats = statSync(filePath);
  } catch {
    return;
  }
  if (!stats.isFile() || stats.size > 2_000_000) return;

  let buffer;
  try {
    buffer = readFileSync(filePath);
  } catch {
    return;
  }
  if (buffer.includes(0)) return;

  const text = buffer.toString("utf8");
  const relative = filePath.slice(root.length + 1);
  checked.push(relative);
  text.split(/\r?\n/).forEach((line, index) => {
    if (secretPattern.test(line)) {
      addFinding("high-confidence secret pattern", `${relative}:${index + 1}`);
    }
    if (publicSecretPrefix.test(line)) {
      addFinding("public frontend environment prefix", `${relative}:${index + 1}`);
    }
  });
}

function walk(directory) {
  if (!existsSync(directory)) return;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!skippedDirectories.has(entry.name)) walk(resolve(directory, entry.name));
      continue;
    }
    if (entry.isFile()) scanFile(resolve(directory, entry.name));
  }
}

for (const name of readdirSync(root, { withFileTypes: true })) {
  if (!name.isFile()) continue;
  if (["package.json", "server.mjs", ".gitignore", ".env.example"].includes(name.name)) {
    scanFile(resolve(root, name.name));
  }
}
scanRoots.forEach((name) => walk(resolve(root, name)));

const envExamplePath = resolve(root, ".env.example");
if (!existsSync(envExamplePath)) {
  addFinding("missing env example", ".env.example");
}

const gitignore = existsSync(resolve(root, ".gitignore"))
  ? readFileSync(resolve(root, ".gitignore"), "utf8")
  : "";
if (!/^\.env$/m.test(gitignore) || !/^\.env\.\*$/m.test(gitignore)) {
  addFinding("env files not ignored", ".gitignore");
}
if (!/^!\.env\.example$/m.test(gitignore)) {
  addFinding("env example not unignored", ".gitignore");
}

try {
  runGit(["check-ignore", "-q", ".env"]);
} catch {
  addFinding("env file is not ignored", ".env");
}
try {
  runGit(["check-ignore", "-q", ".env.example"]);
  addFinding("env example is ignored", ".env.example");
} catch {
  // Expected: the non-secret example must remain trackable.
}

const trackedFiles = runGit(["ls-files"]).split(/\r?\n/).filter(Boolean);
for (const file of trackedFiles) {
  if (secretPathPattern.test(file) && !allowedExamplePath.test(file)) {
    addFinding("secret-like file tracked", file);
  }
}

const historyFiles = runGit(["log", "--all", "--pretty=format:", "--name-only"])
  .split(/\r?\n/)
  .map((file) => file.trim())
  .filter(Boolean);
for (const file of new Set(historyFiles)) {
  if (secretPathPattern.test(file) && !allowedExamplePath.test(file)) {
    addFinding("secret-like path in git history", file);
  }
}

const commits = runGit(["rev-list", "--all"]).split(/\r?\n/).filter(Boolean);
for (const commit of commits) {
  try {
    const matches = runGit(
      ["grep", "-I", "-l", "-E", secretPattern.source, commit, "--"],
      { allowFailure: true }
    );
    if (matches) {
      for (const match of matches.split(/\r?\n/).filter(Boolean)) {
        addFinding("secret pattern in git history", match);
      }
    }
  } catch {
    // Git grep exits non-zero when a commit has no matching files.
  }
}

const remote = runGit(["config", "--get", "remote.origin.url"], { allowFailure: true });
if (/https:\/\/[^/@]+:[^/@]+@/i.test(remote)) {
  addFinding("credentials embedded in remote URL", "git remote.origin.url");
}

if (findings.length) {
  console.error("Security check failed:");
  for (const finding of findings) {
    console.error(`- ${finding.type}: ${finding.location}`);
  }
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      status: "ok",
      node: basename(process.execPath),
      filesScanned: checked.length,
      commitsScanned: commits.length,
      checks: [
        "worktree and deployment output secret patterns",
        "public frontend environment prefixes",
        ".env ignore rules",
        "tracked secret-like paths",
        "secret-like paths in git history",
        "high-confidence secret patterns in git history",
        "credentials embedded in remote URL"
      ]
    },
    null,
    2
  )
);
