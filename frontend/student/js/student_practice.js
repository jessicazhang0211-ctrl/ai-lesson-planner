const practiceDict = {
  zh: {
    pageTitle: "练习 · 学生端",
    heroTitle: "练习任务",
    heroSub: "优先继续已保存的练习，再开始新任务。",
    btnQuickPractice: "开始练习",
    taskTitle: "我的练习",
    taskSub: "查看作业、继续草稿或回顾已完成练习",
    btnRefresh: "刷新",
    pending: "待完成",
    saved: "已保存",
    completed: "已完成",
    empty: "暂无符合条件的练习。",
    search: "搜索练习或班级",
    done: "没有待完成的练习。可在已完成列表中回顾答案。"
  },
  en: {
    pageTitle: "Practice · Student",
    heroTitle: "Practice",
    heroSub: "Resume a saved exercise first, then move on to a new task.",
    btnQuickPractice: "Start practice",
    taskTitle: "My assignments",
    taskSub: "Check tasks, resume saved work or review completed exercises.",
    btnRefresh: "Refresh",
    pending: "Pending",
    saved: "Saved",
    completed: "Completed",
    empty: "No matching exercises.",
    search: "Search by title or class",
    done: "You’re up to date. Open Completed to review your answers."
  }
};
const i18n = window.I18N;
i18n.registerDict("studentPractice", practiceDict);

let practiceTasks = [];
let taskFilter = "pending";
const taskBox = document.getElementById("taskList");
const quick = document.getElementById("btnQuickPractice");
const refreshTasks = document.getElementById("btnRefreshTasks");
const searchTasks = document.getElementById("taskSearch");

function renderTasks() {
  const labels = practiceDict[getLocale()];
  const query = searchTasks.value.trim().toLocaleLowerCase();
  const pending = practiceTasks.filter(task => task.status !== "completed");
  const saved = pending.filter(task => task.status === "saved");
  const completed = practiceTasks.filter(task => task.status === "completed");
  const groups = { pending, saved, completed };
  const tasks = groups[taskFilter].filter(item =>
    [item.title, item.class_name].some(value => String(value || "").toLocaleLowerCase().includes(query))
  );
  document.querySelectorAll("[data-filter]").forEach(button => {
    const key = button.dataset.filter;
    button.setAttribute("aria-pressed", String(key === taskFilter));
    button.textContent = `${labels[key]} · ${groups[key].length}`;
  });
  const next = saved[0] || pending[0];
  quick.disabled = !next;
  quick.textContent = saved.length ? shellText("resume") : labels.btnQuickPractice;
  quick.onclick = () => { if (next) window.location.href = taskLink(next.publish_id); };
  renderExerciseList(taskBox, tasks, taskFilter === "pending" && !pending.length && completed.length ? labels.done : labels.empty);
}

async function loadTasks() {
  const controls = [searchTasks, refreshTasks, ...document.querySelectorAll("[data-filter]")];
  [...controls, quick].forEach(control => control.disabled = true);
  studentMessage(taskBox, shellText("loading"));
  try {
    const assignments = normalizeAssignments(await apiGet("/api/student/assignments"));
    practiceTasks = assignments.filter(task => task.resource_type === "exercise");
    renderTasks();
    controls.forEach(control => control.disabled = false);
  } catch {
    refreshTasks.disabled = false;
    studentMessage(taskBox, shellText("loadError"), loadTasks);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  requireLogin();
  applySystemSettings();
  loadStudentProfile();
  function translate() {
    i18n.applyDataI18n("studentPractice", document);
    document.title = practiceDict[getLocale()].pageTitle;
    if (!searchTasks.disabled) renderTasks();
  }
  translate();
  i18n.onLocaleChange(translate);
  refreshTasks.addEventListener("click", loadTasks);
  searchTasks.addEventListener("input", renderTasks);
  document.querySelectorAll("[data-filter]").forEach(button => {
    button.addEventListener("click", () => {
      taskFilter = button.dataset.filter;
      renderTasks();
    });
  });
  loadTasks();
});
