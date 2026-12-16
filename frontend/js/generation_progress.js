(function (global) {
  if (global.GenerationProgress) return;
  let current = null;

  function start({ kind, total = 1, weight = 1 }) {
    if (current?.active) {
      if (current.element.isConnected) return current;
      current.stop();
    }
    const output = document.getElementById("output");
    const empty = document.getElementById("emptyState");
    const main = output.closest("main");
    const model = document.querySelector("[data-generation-model]")?.dataset.generationModelName || "default";
    const storageKey = `generation_duration_v1:${kind}:${model}`;
    const units = Math.max(1, Math.floor(Number(total) || 1));
    const scale = Math.max(0.5, Math.min(5, Number(weight) || 1));
    let estimate = kind === "lesson" ? 90000 : 60000;
    try {
      const saved = Number(localStorage.getItem(storageKey));
      if (Number.isFinite(saved) && saved >= 1000 && saved <= 900000) estimate = saved;
    } catch { /* Generation still works when browser storage is unavailable. */ }

    const started = performance.now();
    let stepStarted = started;
    let completed = 0;
    let percent = 0;
    let finished = false;
    let timer;
    const root = document.createElement("div");
    root.className = "generation-progress";
    root.innerHTML = '<div class="generation-progress-spinner" aria-hidden="true"></div>'
      + '<div class="generation-progress-status" role="status"></div>'
      + '<div class="generation-progress-step"></div>'
      + '<div class="generation-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100"><div class="generation-progress-fill"></div></div>'
      + '<div class="generation-progress-percent"></div>'
      + '<div class="generation-progress-time"></div>'
      + '<div class="generation-progress-elapsed"></div>'
      + '<div class="generation-progress-note"></div>';
    const status = root.querySelector(".generation-progress-status");
    const step = root.querySelector(".generation-progress-step");
    const track = root.querySelector(".generation-progress-track");
    const fill = root.querySelector(".generation-progress-fill");
    const percentage = root.querySelector(".generation-progress-percent");
    const remaining = root.querySelector(".generation-progress-time");
    const elapsed = root.querySelector(".generation-progress-elapsed");
    const note = root.querySelector(".generation-progress-note");

    // Keep preview actions and history from replacing a generation in progress.
    const controls = Array.from(main.querySelectorAll("input, select, textarea, button, a"));
    const states = controls.map(element => ({
      element, disabled: element.disabled,
      ariaDisabled: element.getAttribute("aria-disabled"), tabIndex: element.getAttribute("tabindex")
    }));
    controls.forEach(element => {
      if ("disabled" in element) element.disabled = true;
      element.setAttribute("aria-disabled", "true");
      element.setAttribute("tabindex", "-1");
      element.classList.add("generation-control-busy");
    });
    function blockActions(event) {
      if (event.target.closest("a, button, .hitem")) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }
    main.addEventListener("click", blockActions, true);
    const editable = output.getAttribute("contenteditable");
    output.setAttribute("contenteditable", "false");
    output.setAttribute("aria-busy", "true");
    delete output.dataset.rawText;
    output.replaceChildren(root);
    empty.style.display = "none";

    function formatDuration(ms, en) {
      const seconds = Math.max(0, Math.ceil(ms / 1000));
      const minutes = Math.floor(seconds / 60);
      const rest = seconds % 60;
      return en
        ? (minutes ? `${minutes}m ${rest}s` : `${rest}s`)
        : (minutes ? `${minutes}分${rest}秒` : `${rest}秒`);
    }

    function render() {
      if (!root.isConnected) {
        controller.stop();
        return;
      }
      let locale = "zh";
      try { locale = global.I18N?.getLocale() || localStorage.getItem("locale") || "zh"; } catch { /* Default language. */ }
      const en = locale.toLowerCase().startsWith("en");
      const now = performance.now();
      const stepElapsed = now - stepStarted;
      const unitEstimate = estimate * scale;
      const fraction = Math.min(0.92, 0.92 * (1 - Math.exp(-stepElapsed / unitEstimate * 2)));
      percent = finished ? 100 : Math.max(percent, Math.min(98, ((completed + fraction) / units) * 100));
      const value = Math.floor(percent);
      fill.style.width = `${percent}%`;
      track.setAttribute("aria-valuenow", String(value));
      track.setAttribute("aria-label", en ? "Estimated generation progress" : "预估生成进度");
      percentage.textContent = finished ? "100%" : `${value}% · ${en ? "Estimated progress" : "预估进度"}`;
      const message = finished
        ? (en ? "Generation complete" : "生成完成")
        : completed >= units
          ? (en ? "Preparing the preview…" : "正在整理预览内容…")
          : (en ? "Generating, please wait…" : "生成中，请稍候…");
      if (status.textContent !== message) status.textContent = message;
      step.textContent = units > 1
        ? (en ? `Lesson ${Math.min(completed + 1, units)} of ${units} · ${completed} completed`
          : `第 ${Math.min(completed + 1, units)} / ${units} 节 · 已完成 ${completed} 节`)
        : "";
      if (finished) {
        remaining.textContent = en ? "Estimated remaining: 0s" : "预计剩余：0秒";
      } else if (completed >= units) {
        remaining.textContent = en ? "Estimated remaining: almost done" : "预计剩余：即将完成";
      } else if (stepElapsed > unitEstimate) {
        remaining.textContent = en
          ? "Taking longer than estimated. Recalculating remaining time…"
          : "耗时超出预计，正在重新估算剩余时间…";
      } else {
        const time = formatDuration(unitEstimate * (units - completed) - stepElapsed, en);
        remaining.textContent = en ? `Estimated remaining: about ${time}` : `预计剩余：约 ${time}`;
      }
      elapsed.textContent = (en ? "Elapsed: " : "已用时：") + formatDuration(now - started, en);
      note.textContent = en
        ? "Progress and remaining time are estimates based on recent generations. Actual duration may vary."
        : "进度及剩余时间根据近期生成耗时估算，实际耗时可能有所变化。";
    }

    const controller = {
      active: true,
      element: root,
      completeStep() {
        if (!this.active || completed >= units) return;
        const now = performance.now();
        const duration = (now - stepStarted) / scale;
        if (duration >= 1000 && duration <= 900000) {
          estimate = Math.round(estimate * 0.4 + duration * 0.6);
          try { localStorage.setItem(storageKey, String(estimate)); } catch { /* Optional timing cache. */ }
        }
        completed += 1;
        stepStarted = now;
        render();
      },
      finish() {
        if (!this.active) return;
        finished = true;
        completed = units;
        clearInterval(timer);
        render();
      },
      stop() {
        if (!this.active) return;
        this.active = false;
        clearInterval(timer);
        global.removeEventListener("app:locale-changed", render);
        global.removeEventListener("pagehide", onPageHide);
        main.removeEventListener("click", blockActions, true);
        states.forEach(({ element, disabled, ariaDisabled, tabIndex }) => {
          if ("disabled" in element) element.disabled = disabled;
          element.classList.remove("generation-control-busy");
          if (ariaDisabled === null) element.removeAttribute("aria-disabled");
          else element.setAttribute("aria-disabled", ariaDisabled);
          if (tabIndex === null) element.removeAttribute("tabindex");
          else element.setAttribute("tabindex", tabIndex);
        });
        if (editable === null) output.removeAttribute("contenteditable");
        else output.setAttribute("contenteditable", editable);
        output.removeAttribute("aria-busy");
        if (current === this) current = null;
      }
    };
    function onPageHide() { controller.stop(); }
    current = controller;
    global.addEventListener("app:locale-changed", render);
    global.addEventListener("pagehide", onPageHide);
    timer = setInterval(render, 1000);
    render();
    return controller;
  }

  global.GenerationProgress = { start };
})(window);
