const studentShellDict = {
  zh: {
    appName: "AI Lesson Planner",
    student: "学生端", collapse: "切换导航栏", settingsShort: "设置",
    indexShort: "首页", practiceShort: "练习", reviewShort: "复习", lessonsShort: "教案", scoresShort: "成绩",
    pending: "待完成", saved: "已保存", completed: "已完成", start: "开始", resume: "继续", view: "查看",
    loading: "正在加载…", retry: "重新加载", loadError: "暂时无法加载，请重试。",
    menuSettings: "设置",
    menuLogout: "退出登录",
    navOverview: "学习概览",
    navPractice: "练习",
    navReview: "复习",
    navLessons: "教案资源",
    navScores: "成绩与学情",
    navSettings: "设置"
  },
  en: {
    student: "Student", collapse: "Toggle navigation", settingsShort: "Settings",
    indexShort: "Home", practiceShort: "Practice", reviewShort: "Review", lessonsShort: "Lessons", scoresShort: "Scores",
    pending: "Pending", saved: "Saved", completed: "Completed", start: "Start", resume: "Resume", view: "View",
    loading: "Loading…", retry: "Retry", loadError: "Unable to load. Please try again.",
    appName: "AI Lesson Planner",
    menuSettings: "Settings",
    menuLogout: "Log out",
    navOverview: "Overview",
    navPractice: "Practice",
    navReview: "Review",
    navLessons: "Lessons",
    navScores: "Scores & Insights",
    navSettings: "Settings"
  }
};

const commonI18n = window.I18N || null;
if (commonI18n) commonI18n.registerDict("studentShell", studentShellDict);

function getLocale() {
  if (commonI18n) return commonI18n.getLocale();
  return (localStorage.getItem("locale") || "zh").toLowerCase().startsWith("en") ? "en" : "zh";
}

function applyStudentShellI18n(root) {
  const locale = getLocale();
  const toggle = document.querySelector(".toggle-btn");
  if (toggle) toggle.setAttribute("aria-label", shellText("collapse"));
  document.documentElement.lang = locale === "en" ? "en" : "zh-CN";
  document.querySelectorAll(".menu a").forEach(link => {
    link.title = shellText(link.querySelector("[data-i18n]").dataset.i18n);
  });
  if (commonI18n) {
    commonI18n.applyDataI18n("studentShell", root || document);
  }
}

if (commonI18n) {
  commonI18n.onLocaleChange(() => {
    applyStudentShellI18n(document);
  });
}

function applySystemSettings() {
  const fontSize = localStorage.getItem("font_size") || "medium";
  document.documentElement.setAttribute("data-font", fontSize);
  applyStudentShellI18n(document);
}

function shellText(key) {
  return (studentShellDict[getLocale()] || studentShellDict.zh)[key];
}

function studentEscape(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
}

// All paths below are local drawing instructions. No icon font or CDN needed.
function studentIcon(name) {
  const paths = {
    index: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    practice: "M14 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-9 M18 2l4 4-11 11-5 1 1-5z M15 5l4 4",
    review: "M3 11a9 9 0 1 1 2 7 M3 4v7h7 M12 7v5l3 2",
    lessons: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
    scores: "M3 3v18h18 M8 17v-6 M13 17V5 M18 17V8",
    settings: "M10 3h4l1 2.5 2 1L20 6l2 4-2 2v2l2 2-2 3-3-.5-2 1-1 2h-4l-1-2-2-1-3 .5-2-3 2-2v-2l-2-2 2-4 3 .5 2-1Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
    panel: "M3 4h18v16H3z M9 4v16",
    down: "M6 9l6 6 6-6",
    completed: "M21 12a9 9 0 1 1-9-9 10 10 0 0 1 4 1 M8 12l3 3L21 5",
    pending: "M9 5H5v16h14V5h-4 M9 3h6v4H9z M9 11h6 M9 15h4",
    medal: "M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M8 15l-1 7 5-3 5 3-1-7 M10 9l1.5 1.5L15 7",
    retry: "M4 10a8 8 0 1 1 1 7 M4 4v6h6",
    arrow: "M4 12h15 M13 6l6 6-6 6",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6"
  };
  return `<svg class="student-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}

function mountStudentShell() {
  const sidebar = document.getElementById("sidebar");
  const header = document.querySelector(".topbar");
  if (!sidebar || !header) return;
  const nav = [
    ["index", "navOverview", "./index.html"], ["practice", "navPractice", "./practice.html"],
    ["review", "navReview", "./review.html"], ["lessons", "navLessons", "./lessons.html"],
    ["scores", "navScores", "./scores.html"], ["settings", "navSettings", "./settings.html"]
  ];
  header.innerHTML = `
    <a class="topbar-left" href="./index.html">
      <img src="../assets/brand.svg" class="logo" alt="">
      <span class="system-name">AI Lesson Planner</span>
      <span class="student-badge" data-i18n="student"></span>
    </a>
    <div class="topbar-right">
      <button class="account" aria-controls="userMenu" aria-expanded="false">
        <img src="../assets/avatar.svg" class="avatar" alt="" id="studentAvatar">
        <span class="username" id="studentName">Student</span>${studentIcon("down")}
      </button>
      <div class="user-menu" id="userMenu" hidden>
        <a href="./settings.html" data-i18n="menuSettings"></a>
        <button class="logout" data-i18n="menuLogout"></button>
      </div>
    </div>`;
  sidebar.innerHTML = `
    <nav class="menu">${nav.map(([id, key, href]) => `
      <a class="menu-item" href="${href}" ${id === sidebar.dataset.section ? 'aria-current="page"' : ""}>
        ${studentIcon(id)}<span class="full" data-i18n="${key}"></span><span class="short" data-i18n="${id}Short"></span>
      </a>`).join("")}
    </nav>
    <button class="toggle-btn" aria-expanded="true" aria-controls="sidebar" data-i18n-title="collapse">
      ${studentIcon("panel")}<span class="full" data-i18n="collapse"></span>
    </button>`;
  const toggle = sidebar.querySelector(".toggle-btn");
  const setCollapsed = collapsed => {
    sidebar.classList.toggle("collapsed", collapsed);
    toggle.setAttribute("aria-expanded", String(!collapsed));
  };
  setCollapsed(sessionStorage.getItem("student_sidebar") === "compact");
  toggle.onclick = () => {
    setCollapsed(!sidebar.classList.contains("collapsed"));
    sessionStorage.setItem("student_sidebar", sidebar.classList.contains("collapsed") ? "compact" : "full");
  };

  const account = header.querySelector(".account");
  const menu = document.getElementById("userMenu");
  function showMenu(open) {
    menu.hidden = !open;
    account.setAttribute("aria-expanded", String(open));
  }
  account.onclick = () => showMenu(menu.hidden);
  header.querySelector(".logout").onclick = logout;
  document.addEventListener("click", event => {
    if (!event.target.closest(".topbar-right")) showMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !menu.hidden) {
      showMenu(false);
      account.focus();
    }
  });
  document.querySelectorAll(".kpi-card").forEach((card, i) => {
    card.insertAdjacentHTML("afterbegin", studentIcon(["pending", "completed", "scores", "medal"][i]));
  });
  document.querySelector(".task-search")?.insertAdjacentHTML("afterbegin", studentIcon("search"));
}

mountStudentShell();

function studentMessage(box, message, retry) {
  if (!box) return;
  const row = document.createElement("div");
  row.className = "student-message";
  row.textContent = message;
  if (retry) {
    const button = document.createElement("button");
    button.className = "btn";
    button.textContent = shellText("retry");
    button.addEventListener("click", retry);
    row.append(button);
  }
  box.replaceChildren(row);
}

function taskLink(id) {
  return `./practice_do.html?publish_id=${Number(id)}`;
}

function renderExerciseList(box, tasks, emptyText) {
  if (!tasks.length) return studentMessage(box, emptyText);
  box.innerHTML = tasks.map(item => {
    const status = item.status === "completed" ? "completed" : item.status === "saved" ? "saved" : "pending";
    const action = {completed: "view", saved: "resume", pending: "start"}[status];
    const title = item.title || shellText("navPractice");
    const meta = [item.class_name, item.created_at?.slice(0, 16)].filter(Boolean).join(" · ");
    return `<a class="task-item ${status}" href="${taskLink(item.publish_id)}">
      ${studentIcon(status === "saved" ? "practice" : status)}
      <div class="task-content">
        <div class="task-title">${studentEscape(title)}</div>
        <div class="task-meta"><span>${shellText(status)}</span> ${studentEscape(meta)}</div>
      </div>
      <span class="task-cta">${shellText(action)}${studentIcon("arrow")}</span>
    </a>`;
  }).join("");
}

function logout() {
  localStorage.removeItem("must_change_password");
  localStorage.removeItem("login_user");
  localStorage.removeItem("auth_token");
  localStorage.removeItem("login_role");
  window.location.href = "./login.html";
}

function studentKey(field) {
  const user = JSON.parse(localStorage.getItem("login_user") || "{}");
  return "student:" + user.id + ":" + field;
}

function loadStudentProfile() {
  const raw = localStorage.getItem("login_user");
  if (!raw) return;
  let user;
  try { user = JSON.parse(raw) || {}; } catch { return; }
  const name = user.nickname || user.name || user.email || "Student";
  const nameEl = document.getElementById("studentName");
  if (nameEl) nameEl.textContent = name;

  const avatar = localStorage.getItem(studentKey("avatar"));
  const avatarEl = document.getElementById("studentAvatar");
  if (avatar && avatarEl) avatarEl.src = avatar;
}

function requireLogin() {
  const token = localStorage.getItem("auth_token");
  const userRaw = localStorage.getItem("login_user") || "";
  let role = "";
  try {
    const user = JSON.parse(userRaw);
    role = user.role || "";
  } catch {
    role = "";
  }

  if (!token || role !== "student") {
    if (token && role === "teacher") {
      window.location.replace("/teacher/index.html");
      return;
    }
    localStorage.removeItem("auth_token");
    localStorage.removeItem("login_user");
    localStorage.removeItem("login_role");
    window.location.href = "./login.html";
  }
}

const API_BASE = "";

function getToken() {
  return localStorage.getItem("auth_token") || "";
}

let redirectingStudent = false;
function redirectToLoginOnAuthError(message) {
  const msg = String(message || "").toLowerCase();
  const hit = msg.includes("401") || msg.includes("expired") || msg.includes("missing user") || msg.includes("token");
  if (!hit) return false;
  if (redirectingStudent) return true;
  redirectingStudent = true;

  localStorage.removeItem("auth_token");
  localStorage.removeItem("login_user");
  localStorage.removeItem("login_role");

  const locale = getLocale();
  const notice = locale === "en" ? "Session expired. Please sign in again." : "登录已失效，请重新登录。";
  if (!window.location.pathname.toLowerCase().endsWith("/login.html")) {
    alert(notice);
    window.location.href = "./login.html";
  }
  return true;
}

async function apiGet(path) {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.code !== 0) {
    const mustChangePassword = !!(data && data.data && data.data.must_change_password);
    const msg = String(data.message || "api error");

    if (redirectToLoginOnAuthError(res.status === 401 ? "401" : msg)) {
      throw new Error(msg || "401 unauthorized");
    }

    if (mustChangePassword || msg.includes("password reset required")) {
      localStorage.setItem("must_change_password", "1");
      const locale = getLocale();
      const notice = locale === "en"
        ? "Please change your initial password in Settings before accessing assignments."
        : "请先在设置中修改初始密码后再使用作业功能。";
      const inSettings = !!document.getElementById("settingsPanel");
      if (!inSettings && !redirectingStudent) {
        redirectingStudent = true;
        alert(notice);
        window.location.href = "./settings.html";
      }
    }
    throw new Error(msg);
  }
  return data.data;
}

function normalizeAssignments(payload) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];

  if (Array.isArray(payload.assignments)) return payload.assignments;
  if (Array.isArray(payload.items)) return payload.items;
  if (Array.isArray(payload.list)) return payload.list;
  if (Array.isArray(payload.rows)) return payload.rows;

  return [];
}
