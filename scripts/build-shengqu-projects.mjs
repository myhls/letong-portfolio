import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dataPath = resolve(root, "content/shengqu-ai/projects.json");
const outputRoot = resolve(root, "site/projects/shengqu-ai");
const indexPath = resolve(root, "site/index.html");
const cssVersion = "1.0.3";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function assert(condition, message) {
  if (!condition) throw new Error(`[concepts] ${message}`);
}

function sectionGroups(blocks) {
  const groups = [];
  let current = null;

  for (const block of blocks) {
    if (block.type === "heading" && block.level === 2) {
      current = { title: block.text.replace(/^\d+\s*/, "").trim(), blocks: [] };
      groups.push(current);
      continue;
    }
    if (!current) {
      current = { title: "项目概览", blocks: [] };
      groups.push(current);
    }
    current.blocks.push(block);
  }

  return groups;
}

function renderTable(block) {
  return `<div class="concept-table-wrap">
  <table>
    <thead>
      <tr>${block.headers.map((cell) => `<th>${escapeHtml(cell)}</th>`).join("")}</tr>
    </thead>
    <tbody>
      ${block.rows
        .map(
          (row) =>
            `<tr>${block.headers
              .map((_, index) => `<td>${escapeHtml(row[index] || "")}</td>`)
              .join("")}</tr>`
        )
        .join("\n      ")}
    </tbody>
  </table>
</div>`;
}

function renderBlock(block) {
  if (block.type === "heading") {
    const tag = block.level === 3 ? "h3" : "h4";
    return `<${tag}>${escapeHtml(block.text)}</${tag}>`;
  }
  if (block.type === "paragraph") {
    return `<p>${escapeHtml(block.text)}</p>`;
  }
  if (block.type === "list") {
    return `<ul>${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
  }
  if (block.type === "table") {
    return renderTable(block);
  }
  if (block.type === "figure") {
    const src = `../../assets/projects/shengqu-ai/twelve-twelve/${block.image}`;
    return `<figure class="concept-figure">
  <img src="${escapeHtml(src)}" alt="${escapeHtml(block.caption)}" loading="lazy" decoding="async" />
  <figcaption>${escapeHtml(block.caption)}</figcaption>
</figure>`;
  }
  return "";
}

function pageShell({ title, description, content, pageClass = "" }) {
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="theme-color" content="#f7f3fc" />
    <title>${escapeHtml(title)}</title>
    <link rel="icon" href="../../assets/favicon.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="../../css/styles.css?v=${cssVersion}" />
    <link rel="stylesheet" href="../../css/simple.css?v=${cssVersion}" />
    <link rel="stylesheet" href="../../css/shengqu.css?v=${cssVersion}" />
  </head>
  <body class="concept-page ${pageClass}">
    <a class="skip-link" href="#main">跳到主要内容</a>
    <header class="concept-header">
      <div class="concept-header-inner">
        <a class="concept-brand" href="../../index.html#home" aria-label="1111号个人主页">
          <span class="concept-brand-mark" aria-hidden="true">11</span>
          <span>
            <strong>1111号</strong>
            <small>GAME CONCEPT ARCHIVE</small>
          </span>
        </a>
        <nav class="concept-nav" aria-label="游戏概念档案导航">
          <a href="../../index.html#projects">全部项目</a>
          <a href="./index.html">概念档案</a>
        </nav>
      </div>
    </header>
    ${content}
    <footer class="concept-footer">
      <span>1111号 · 2026 Game Concept Archive</span>
      <a href="../../index.html#projects">返回作品集</a>
    </footer>
  </body>
</html>
`;
}

function projectImageSrc(project, prefix = "") {
  if (project.coverImage) {
    return `${prefix}assets/projects/shengqu-ai/${project.coverImage}`;
  }
  if (project.heroImage) {
    return `${prefix}assets/projects/shengqu-ai/twelve-twelve/${project.heroImage}`;
  }
  return null;
}

function renderCard(project) {
  const imageSrc = projectImageSrc(project, "../../");
  const image = imageSrc
    ? `<div class="concept-card-media">
        <img src="${escapeHtml(imageSrc)}" alt="${escapeHtml(
          project.title
        )}项目封面" loading="lazy" decoding="async" />
      </div>`
    : "";
  const playLink = project.playUrl
    ? `<a class="concept-play-link" href="${escapeHtml(
        project.playUrl
      )}" target="_blank" rel="noreferrer" aria-label="试玩${escapeHtml(
        project.title
      )}（新窗口打开）">试玩 <span aria-hidden="true">↗</span></a>`
    : "";

  return `<article class="concept-card">
  ${playLink}
  <a class="concept-card-link" href="./${escapeHtml(project.slug)}.html" aria-label="查看${escapeHtml(
    project.title
  )}项目详情">
    ${image}
    <div class="concept-card-body">
      <div class="concept-card-topline">
        <span>${String(project.order).padStart(2, "0")}</span>
        <span>${escapeHtml(project.englishTitle)}</span>
      </div>
      <h2>${escapeHtml(project.title)}</h2>
      <p class="concept-card-tagline">${escapeHtml(project.tagline)}</p>
      <div class="concept-card-meta">
        <span>${escapeHtml(project.genre)}</span>
        <span>${escapeHtml(project.status)}</span>
      </div>
      <span class="concept-card-action">打开策划案 <span aria-hidden="true">→</span></span>
    </div>
  </a>
</article>`;
}

function renderMainProjectCard(project) {
  const imageSrc = projectImageSrc(project);
  const visual = imageSrc
    ? `<div class="project-visual concept-project-visual has-image" aria-hidden="true">
        <img src="${escapeHtml(imageSrc)}" alt="" loading="lazy" decoding="async" />
        <span class="concept-project-index">${String(project.order).padStart(2, "0")}</span>
      </div>`
    : `<div class="project-visual concept-project-visual" aria-hidden="true">
        <span class="concept-project-index">${String(project.order).padStart(2, "0")}</span>
        <strong>${escapeHtml(project.englishTitle)}</strong>
        <span>NEW GAME CONCEPT</span>
      </div>`;

  return `<article class="project-card concept-project-card reveal" data-project-categories="concept">
  <a class="project-link" href="projects/shengqu-ai/${escapeHtml(
    project.slug
  )}.html" aria-label="查看${escapeHtml(project.title)}游戏概念详情"></a>
  ${
    project.playUrl
      ? `<a class="project-play-link" href="${escapeHtml(
          project.playUrl
        )}" target="_blank" rel="noreferrer" aria-label="试玩${escapeHtml(
          project.title
        )}（新窗口打开）">试玩 <span aria-hidden="true">↗</span></a>`
      : ""
  }
  ${visual}
  <div class="project-copy">
    <div class="project-meta">
      <span>${escapeHtml(project.genre)}</span>
      <span>${escapeHtml(project.status)}</span>
    </div>
    <h3>${escapeHtml(project.title)}</h3>
    <p>${escapeHtml(project.tagline)}</p>
    <ul class="tag-list">
      ${project.tags.slice(0, 3).map((tag) => `<li>${escapeHtml(tag)}</li>`).join("")}
    </ul>
    <span class="project-cta">查看策划案 <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5" /></svg></span>
  </div>
</article>`;
}

function renderIndex(data) {
  const playable = data.projects.filter((project) => project.playUrl).length;
  const content = `<main id="main">
  <section class="concept-hero concept-shell">
    <div>
      <p class="concept-kicker">${escapeHtml(data.englishTitle)} / ${escapeHtml(data.year)}</p>
      <h1>${escapeHtml(data.title)}</h1>
      <p class="concept-hero-intro">${escapeHtml(data.intro)}</p>
    </div>
    <dl class="concept-stats">
      <div><dt>游戏概念</dt><dd>${data.projects.length}</dd></div>
      <div><dt>在线试玩</dt><dd>${playable}</dd></div>
      <div><dt>类型跨度</dt><dd>恐怖 / 叙事 / 解谜</dd></div>
    </dl>
  </section>

  <section class="concept-grid concept-shell" aria-label="游戏概念列表">
    ${data.projects.map(renderCard).join("\n")}
  </section>

  <section class="concept-disclaimer concept-shell">
    <span>CONTENT NOTE</span>
    <p>${escapeHtml(data.disclaimer)}</p>
  </section>
</main>`;

  return pageShell({
    title: `${data.title}｜1111号`,
    description: data.intro,
    content,
    pageClass: "concept-index-page"
  });
}

function renderDetail(project, data) {
  const groups = sectionGroups(project.sections);
  const visible = groups.slice(0, 4);
  const deep = groups.slice(4);
  const imageSrc = projectImageSrc(project, "../../");
  const heroImage = imageSrc
    ? `<figure class="concept-detail-cover">
        <img src="${escapeHtml(imageSrc)}" alt="${escapeHtml(project.title)}项目封面" />
      </figure>`
    : "";
  const playLink = project.playUrl
    ? `<a class="concept-detail-play" href="${escapeHtml(
        project.playUrl
      )}" target="_blank" rel="noreferrer">打开试玩 <span aria-hidden="true">↗</span></a>`
    : "";

  const content = `<main id="main" class="concept-detail-main concept-shell">
  <nav class="concept-breadcrumb" aria-label="面包屑">
    <a href="./index.html">${escapeHtml(data.title)}</a>
    <span>/</span>
    <span>${String(project.order).padStart(2, "0")}</span>
  </nav>

  <header class="concept-detail-hero">
    <div class="concept-detail-copy">
      <p class="concept-kicker">${String(project.order).padStart(2, "0")} / ${escapeHtml(
        project.englishTitle
      )}</p>
      <h1>${escapeHtml(project.title)}</h1>
      <p class="concept-detail-tagline">${escapeHtml(project.tagline)}</p>
      <p class="concept-detail-summary">${escapeHtml(project.summary)}</p>
      <div class="concept-tags">
        ${project.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}
      </div>
    </div>
    <aside class="concept-detail-meta" aria-label="项目信息">
      <span>PROJECT FILE</span>
      <dl>
        <div><dt>类型</dt><dd>${escapeHtml(project.genre)}</dd></div>
        <div><dt>平台</dt><dd>${escapeHtml(project.platform)}</dd></div>
        <div><dt>体验</dt><dd>${escapeHtml(project.duration)}</dd></div>
        <div><dt>状态</dt><dd>${escapeHtml(project.status)}</dd></div>
        <div><dt>职责</dt><dd>${escapeHtml(project.role)}</dd></div>
      </dl>
      ${playLink}
    </aside>
  </header>

  ${heroImage}

  <div class="concept-content-layout">
    <article class="concept-article">
      ${visible
        .map(
          (group, index) => `<section class="concept-section">
        <div class="concept-section-heading">
          <span>${String(index + 1).padStart(2, "0")}</span>
          <h2>${escapeHtml(group.title)}</h2>
        </div>
        ${group.blocks.map(renderBlock).join("\n")}
      </section>`
        )
        .join("\n")}

      ${
        deep.length
          ? `<section class="concept-deep-dive">
              <div class="concept-deep-heading">
                <span>FULL DESIGN FILE</span>
                <h2>系统与制作细节</h2>
                <p>以下内容保留完整策划案中的系统规则、数值、界面、验收与风险说明，可按需展开阅读。</p>
              </div>
              ${deep
                .map(
                  (group, index) => `<details class="concept-details">
                <summary>
                  <span>${String(index + 5).padStart(2, "0")} ${escapeHtml(group.title)}</span>
                  <span aria-hidden="true">+</span>
                </summary>
                <div class="concept-details-body">
                  ${group.blocks.map(renderBlock).join("\n")}
                </div>
              </details>`
                )
                .join("\n")}
            </section>`
          : ""
      }
    </article>
  </div>

  <nav class="concept-page-nav" aria-label="项目切换">
    <a href="./index.html">返回全部概念</a>
    ${
      project.order < data.projects.length
        ? `<a href="./${escapeHtml(data.projects[project.order].slug)}.html">下一个：${escapeHtml(
            data.projects[project.order].title
          )} <span aria-hidden="true">→</span></a>`
        : `<a href="../../index.html#projects">回到作品集 <span aria-hidden="true">→</span></a>`
    }
  </nav>
</main>`;

  return pageShell({
    title: `${project.title}｜游戏概念档案｜1111号`,
    description: project.summary,
    content,
    pageClass: "concept-detail-page"
  });
}

async function main() {
  const data = JSON.parse(await readFile(dataPath, "utf8"));
  assert(Array.isArray(data.projects) && data.projects.length > 0, "必须包含游戏概念项目");
  assert(
    new Set(data.projects.map((project) => project.slug)).size === data.projects.length,
    "项目 slug 必须唯一"
  );

  for (const project of data.projects) {
    assert(project.title && project.summary && project.sections.length, `${project.slug}: 内容不完整`);
    assert(
      /^https:\/\/www\.evomeme\.com\/games\/[a-z0-9]+$/i.test(project.playUrl || ""),
      `${project.slug}: 缺少有效的在线试玩地址`
    );
    if (project.coverImage) {
      assert(
        existsSync(resolve(root, "site/assets/projects/shengqu-ai", project.coverImage)),
        `${project.slug}: 缺少项目封面 ${project.coverImage}`
      );
    }
    if (project.heroImage) {
      assert(
        existsSync(resolve(root, "site/assets/projects/shengqu-ai/twelve-twelve", project.heroImage)),
        `${project.slug}: 缺少项目封面`
      );
    }
    for (const block of project.sections) {
      if (block.type !== "figure") continue;
      assert(
        existsSync(resolve(root, "site/assets/projects/shengqu-ai/twelve-twelve", block.image)),
        `${project.slug}: 缺少配图 ${block.image}`
      );
    }
  }

  await rm(outputRoot, { recursive: true, force: true });
  await mkdir(outputRoot, { recursive: true });
  await writeFile(resolve(outputRoot, "index.html"), renderIndex(data), "utf8");

  for (const project of data.projects) {
    await writeFile(resolve(outputRoot, `${project.slug}.html`), renderDetail(project, data), "utf8");
  }

  const startMarker = "<!-- SHENGQU_PROJECT_CARDS_START -->";
  const endMarker = "<!-- SHENGQU_PROJECT_CARDS_END -->";
  const indexHtml = await readFile(indexPath, "utf8");
  const markerPattern = new RegExp(`${startMarker}[\\s\\S]*?${endMarker}`);
  assert(markerPattern.test(indexHtml), "主项目页缺少游戏概念卡片占位标记");
  const cardBlock = `${startMarker}
${data.projects.map(renderMainProjectCard).join("\n")}
${endMarker}`;
  const updatedIndex = indexHtml.replace(markerPattern, cardBlock);
  if (updatedIndex !== indexHtml) {
    await writeFile(indexPath, updatedIndex, "utf8");
  }

  console.log(
    JSON.stringify(
      {
        generated: data.projects.length + 1,
        projects: data.projects.map((project) => project.slug),
        output: outputRoot
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
