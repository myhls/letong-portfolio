const CONFIG_URL = "./config.yml";
const CMS_SCRIPT_URL = "../vendor/sveltia-cms/sveltia-cms.js";

function showSetupMessage(message) {
  const status = document.querySelector("#vault-status");
  if (!status) return;
  const note = document.createElement("p");
  note.className = "note";
  note.textContent = message;
  status.append(note);
}

async function boot() {
  const response = await fetch(CONFIG_URL, { cache: "no-store" });
  if (!response.ok) {
    showSetupMessage("私有工作区配置暂时不可用，请稍后再试。");
    return;
  }

  const config = await response.text();
  if (config.includes("REPLACE_ME")) {
    showSetupMessage(
      "私有工作区尚未完成初始化。请先完成 Cloudflare Worker 与 GitHub App 配置，再刷新页面。"
    );
    return;
  }

  document.querySelector("#vault-status")?.remove();
  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = CMS_SCRIPT_URL;
    script.onload = resolve;
    script.onerror = reject;
    document.body.append(script);
  }).catch(() => {
    showSetupMessage("编辑器加载失败，请检查网络后刷新页面。");
    return;
  });

  const returnLink = document.createElement("a");
  returnLink.className = "vault-return-link";
  returnLink.href = "../index.html#projects";
  returnLink.textContent = "返回作品集";
  returnLink.setAttribute("aria-label", "返回公开作品集");
  document.body.append(returnLink);
}

boot();
