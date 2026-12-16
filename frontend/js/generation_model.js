(function () {
  const badge = document.querySelector("[data-generation-model]");
  if (!badge) return;

  const kind = badge.getAttribute("data-generation-model");
  if (kind !== "lesson" && kind !== "exercise") return;

  let model = null;
  let failed = false;

  function render() {
    const locale = window.I18N
      ? window.I18N.getLocale()
      : localStorage.getItem("locale") || "zh";
    const isEnglish = locale.toLowerCase().startsWith("en");
    const label = isEnglish ? "Generation model" : "当前生成模型";
    const value = model
      ? `${model.provider} · ${model.model === "gpt-6-sol" ? "GPT-6 Sol" : model.model}`
      : failed
        ? (isEnglish ? "Unavailable" : "暂时无法获取")
        : (isEnglish ? "Loading…" : "加载中…");
    badge.textContent = `${label}${isEnglish ? ": " : "："}${value}`;
  }

  async function load() {
    try {
      const token = localStorage.getItem("auth_token") || "";
      const response = await fetch(`/api/${kind}/model`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const payload = await response.json();
      if (!response.ok || payload.code !== 0 || !payload.data?.model || !payload.data?.provider) {
        throw new Error("Model information unavailable");
      }
      model = payload.data;
      badge.dataset.generationModelName = model.model;
    } catch {
      failed = true;
    }
    render();
  }

  render();
  window.addEventListener("app:locale-changed", render);
  load();
})();
