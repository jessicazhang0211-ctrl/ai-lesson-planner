// Shared navigation and session controls for the teacher pages.
(() => {
  const sidebar = document.querySelector("#sidebar");
  const topbar = document.querySelector(".topbar");
  const page = sidebar.dataset.page;
  const en = () => window.I18N.getLocale() === "en";
  const token = localStorage.getItem("auth_token");
  if (!token) {
    window.location.replace("../login.html");
    return;
  }
  if (localStorage.getItem("login_role") === "student") {
    location.replace("/student/index.html");
    return;
  }

  const icons = {
    dashboard: "M3 4h7v9H3z M14 4h7v5h-7z M3 17h7v3H3z M14 13h7v7h-7z",
    lesson: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
    ppt: "M2 4h20 M4 4v12h16V4 M12 16v3m-5 3 5-3 5 3M8 12l3-3 2 2 3-3",
    exercise: "M13 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7 M9 15l1-4 9-9 3 3-9 9z",
    resource: "M4 5h6l2 3h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z M3 11h18",
    review: "M9 5H5v16h14V5h-4 M9 3h6v4H9z M8 14l3 3 5-6",
    knowledge: "M3 4v16 M7 4v16 M12 7v13 M15 5l6 14",
    validation: "M8 6h13M8 12h13M8 18h13M2 5l1 1 2-2M2 11l1 1 2-2M2 17l1 1 2-2",
    class: "M5 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M2 20v-1q0-4 7-4t7 4v1M16 4q6 4 0 8M18 15q4 1 4 5",
    settings: "M10 2h4l.8 2.7 2.5 1.4 2.7-.6 2 3.3-2 2.2v2l2 2.2-2 3.3-2.7-.6-2.5 1.4L14 22h-4l-.8-2.7-2.5-1.4-2.7.6-2-3.3 2-2.2v-2L2 8.8l2-3.3 2.7.6 2.5-1.4z M8.5 12a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0",
    menu: "M3 5h18M3 12h18M3 19h18",
    down: "M6 9l6 6 6-6",
    exit: "M10 4H4v16h6 M9 12h12 M16 7l5 5-5 5",
    plus: "M4 12h16M12 4v16",
    refresh: "M21 11a9 9 0 1 0-3 7M21 4v7h-7",
    export: "M12 3v12M7 10l5 5 5-5M3 15v5h18v-5",
    target: "M3 12a9 9 0 1 0 9-9 9 9 0 0 0-9 9 M8 12a4 4 0 1 0 4-4 4 4 0 0 0-4 4 M12 12l9-9",
    clock: "M3 12a9 9 0 1 0 9-9 9 9 0 0 0-9 9 M12 7v5l3 2",
    spark: "M9 3Q8 11 2 12q6 1 7 9 1-8 7-9-6-1-7-9z M19 3v6m-3-3h6m-3 9v4m-2-2h4",
  };
  const icon = key => `<svg viewBox="0 0 24 24" class="teacher-icon" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;

  const groups = [
    ["工作台", "Workspace", [
      ["dashboard", "./index.html", "学情分析", "Learning analytics"],
      ["class", "./class_management.html", "班级管理", "Classes"],
      ["review", "./review.html", "作业批改", "Assignment review"],
    ]],
    ["教学设计", "Planning", [
      ["lesson", "./lesson.html", "教案生成", "Lesson planner"],
      ["exercise", "./exercise.html", "习题设计", "Exercise builder"],
      ["ppt", "./ppt.html", "课件制作", "Slide builder"],
      ["resource", "./resource.html", "资源管理", "Resources"],
      ["knowledge", "./knowledge.html", "知识库", "Knowledge base"],
    ]],
    ["系统", "System", [
      ["validation", "./validation.html", "验证日志", "Validation logs"],
      ["settings", "./settings.html", "设置", "Settings"],
    ]],
  ];
  topbar.innerHTML = `
    <button type="button" class="toggle-btn" aria-controls="sidebar">${icon("menu")}</button>
    <a class="topbar-left" href="./index.html"><img src="/assets/brand.svg" alt="" class="logo">
      <span class="system-name" id="appName">AI Lesson Planner</span></a>
    <div class="topbar-right">
      <button type="button" id="userArea" aria-expanded="false" aria-controls="userMenu">
        <img src="/assets/avatar.svg" alt="" class="avatar"><span class="username"></span>${icon("down")}
      </button>
      <div class="user-menu" id="userMenu" hidden>
        <a href="./settings.html">${icon("settings")}<span></span></a>
        <button type="button" class="logout">${icon("exit")}<span></span></button>
      </div>
    </div>`;
  const toggle = topbar.querySelector(".toggle-btn");
  const account = document.getElementById("userArea");
  const menu = document.getElementById("userMenu");
  const mobile = matchMedia("(max-width: 900px)");
  const main = document.querySelector("main.content");
  const shade = document.createElement("div");
  shade.className = "sidebar-shade";
  sidebar.after(shade);
  let compact = localStorage.getItem("teacher_nav") === "compact";

  function updateNavigation(open = false) {
    const drawer = mobile.matches && open;
    sidebar.classList.toggle("collapsed", !mobile.matches && compact);
    sidebar.classList.toggle("open", drawer);
    main.inert = drawer;
    shade.hidden = !drawer;
    toggle.setAttribute("aria-expanded", String(mobile.matches ? drawer : !compact));
  }

  function setAccount(open) {
    menu.hidden = !open;
    account.setAttribute("aria-expanded", String(open));
  }

  function applySystemSettings() {
    document.documentElement.lang = en() ? "en" : "zh-CN";
    document.documentElement.dataset.font = localStorage.getItem("font_size") || "medium";
  }

  function applyTeacherLang() {
    const english = en();
    let user;
    try { user = JSON.parse(localStorage.getItem("login_user")); } catch { /* optional cached name */ }
    toggle.setAttribute("aria-label", english ? "Toggle navigation" : "展开或收起导航栏");
    account.querySelector(".username").textContent = user?.nickname || user?.name || user?.email || (english ? "Teacher" : "教师");
    account.setAttribute("aria-label", english ? "Account menu" : "账户菜单");
    menu.querySelector("a span").textContent = english ? "Settings" : "设置";
    menu.querySelector(".logout span").textContent = english ? "Sign out" : "退出登录";
    sidebar.innerHTML = `<nav class="menu" aria-label="${english ? 'Teacher' : '教师端'}">${groups.map(([zh, enTitle, entries]) =>
      `<div class="nav-group"><div class="nav-label">${english ? enTitle : zh}</div>${entries.map(([id, href, cn, name]) => {
        const label = english ? name : cn;
        return `<a class="menu-item${page === id ? ' active' : ''}" href="${href}" title="${label}" ${page === id ? 'aria-current="page"' : ''}>${icon(id)}<span>${label}</span></a>`;
      }).join("")}</div>`
    ).join("")}</nav>`;
    document.title = `${sidebar.querySelector(".active").title} · AI Lesson Planner`;
  }

  toggle.addEventListener("click", () => {
    if (!mobile.matches) {
      compact = !compact;
      localStorage.setItem("teacher_nav", compact ? "compact" : "expanded");
    }
    updateNavigation(!sidebar.classList.contains("open"));
    if (sidebar.classList.contains("open")) sidebar.querySelector(".active").focus();
  });
  shade.addEventListener("click", () => updateNavigation());
  mobile.addEventListener("change", () => updateNavigation());
  account.addEventListener("click", () => {
    updateNavigation();
    setAccount(menu.hidden);
  });
  menu.querySelector(".logout").addEventListener("click", () => {
    ["auth_token", "login_user", "login_role", "must_change_password", "last_lesson_plan", "last_exercise"].forEach(key => localStorage.removeItem(key));
    location.href = "../login.html";
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".topbar-right")) setAccount(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (!menu.hidden) { setAccount(false); account.focus(); }
    if (sidebar.classList.contains("open")) { updateNavigation(); toggle.focus(); }
  });
  window.applySystemSettings = applySystemSettings;
  window.applyTeacherLang = applyTeacherLang;
  window.addEventListener("app:locale-changed", () => {
    applySystemSettings();
    applyTeacherLang();
  });
  applySystemSettings();
  applyTeacherLang();
  updateNavigation();
  main.querySelectorAll("[data-icon]").forEach(el => el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon)));
  const search = document.getElementById("historySearch");
  if (search) {
    search.placeholder = en() ? "Search recent work" : "搜索最近生成的内容";
    search.setAttribute("aria-label", search.placeholder);
    const list = document.getElementById("historyList");
    const noMatches = document.createElement("div");
    noMatches.className = "hint";
    noMatches.setAttribute("role", "status");
    list.after(noMatches);
    const filter = () => {
      const query = search.value.trim().toLowerCase();
      const rows = list.querySelectorAll(".hitem");
      let visible = 0;
      for (const row of rows) {
        row.hidden = !row.textContent.toLowerCase().includes(query);
        if (!row.hidden) visible++;
      }
      noMatches.textContent = rows.length && !visible ? (en() ? "No matching results" : "没有匹配的记录") : "";
    };
    search.addEventListener("input", filter);
    new MutationObserver(filter).observe(list, { childList: true });
  }
})();
