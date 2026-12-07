import { copyFile, mkdir, readdir, rm } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourceRoot = resolve(root, "node_modules/@sveltia/cms");
const targetRoot = resolve(root, "site/vendor/sveltia-cms");

async function copyRuntimeFiles(source, target) {
  await mkdir(target, { recursive: true });

  for (const entry of await readdir(source, { withFileTypes: true })) {
    if (entry.name.endsWith(".map") || entry.name.endsWith(".mjs")) continue;

    const sourcePath = join(source, entry.name);
    const targetPath = join(target, entry.name);

    if (entry.isDirectory()) {
      await copyRuntimeFiles(sourcePath, targetPath);
      continue;
    }

    if (entry.isFile()) {
      await copyFile(sourcePath, targetPath);
    }
  }
}

await rm(targetRoot, { recursive: true, force: true });
await copyRuntimeFiles(resolve(sourceRoot, "dist"), targetRoot);
await copyFile(resolve(sourceRoot, "LICENSE.txt"), resolve(targetRoot, "LICENSE.txt"));
await mkdir(resolve(targetRoot, "schema"), { recursive: true });
await copyFile(
  resolve(sourceRoot, "schema/sveltia-cms.json"),
  resolve(targetRoot, "schema/sveltia-cms.json")
);

console.log(`Sveltia CMS runtime synced to ${targetRoot}`);
