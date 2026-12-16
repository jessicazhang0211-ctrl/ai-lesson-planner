const studentHomeDict = {
  zh: {
    pageTitle: "学生端 · AI Lesson Planner",
    greeting: "你好，", emptyList: "已完成所有待办，去复习一下吧。", noData: "暂无错题记录",
    btnQuickPractice: "开始练习",
    btnQuickReview: "开始复习",
    kpiTodoLabel: "待完成作业",
    kpiTodoSub: "来自老师发布",
    kpiPracticeLabel: "累计完成",
    kpiPracticeSub: "已提交作业",
    kpiAccuracyLabel: "近 7 天平均分",
    kpiAccuracySub: "已评分作业",
    kpiExamLabel: "最近得分",
    kpiExamSub: "最近一次评分",
    taskTitle: "待办任务",
    taskSub: "老师发布的练习题与作业",
    btnRefresh: "刷新",
    analysisTitle: "个人学情分析",
    analysisSub: "学习趋势与薄弱点提醒",
    weakSpotLabel: "薄弱知识点",
    studyStateLabel: "学习状态",
    studyTipLabel: "建议",
    errorDistLabel: "错因分布"
  },
  en: {
    pageTitle: "Student Dashboard · AI Lesson Planner",
    greeting: "Hello, ", emptyList: "You’re all caught up. Ready to review?", noData: "No mistakes recorded yet",
    btnQuickPractice: "Start Practice",
    btnQuickReview: "Start Review",
    kpiTodoLabel: "Pending",
    kpiTodoSub: "Assignments",
    kpiPracticeLabel: "Completed",
    kpiPracticeSub: "Submitted",
    kpiAccuracyLabel: "Average score",
    kpiAccuracySub: "Last 7 days",
    kpiExamLabel: "Latest score",
    kpiExamSub: "Graded work",
    taskTitle: "To-do list",
    taskSub: "Assignments from your teacher",
    btnRefresh: "Refresh",
    analysisTitle: "Learning Insights",
    analysisSub: "Your progress and next steps",
    weakSpotLabel: "Focus area",
    studyStateLabel: "Study Status",
    studyTipLabel: "Suggestion",
    errorDistLabel: "Error Type Distribution"
  }
};
const i18n = window.I18N || null;
if (i18n) i18n.registerDict("studentHome", studentHomeDict);

function getLocale() {
  return i18n ? i18n.getLocale() : (localStorage.getItem("locale") || "zh");
}

function t(key) {
  if (i18n) return i18n.t("studentHome", key, key);
  const locale = getLocale();
  return (studentHomeDict[locale] && studentHomeDict[locale][key]) || studentHomeDict.zh[key] || key;
}

function translateInsightValue(value, key) {
  const raw = String(value || "").trim();
  if (!raw || getLocale() !== "en") return raw;

  const commonMap = {
    "--": "--",
    "薄弱知识点": "Weak knowledge point",
    "学习状态": "Study status",
    "建议": "Suggestion",
    "基础薄弱": "Needs fundamentals reinforcement",
    "良好": "Good",
    "稳定": "Stable",
    "波动": "Fluctuating",
    "需提升": "Needs improvement",
    "继续保持": "Keep it up",
    "重点复习": "Focus on review",
    "暂无明显薄弱点": "No obvious weak point yet",
    "数据不足": "Insufficient data",
    "表现优秀": "Excellent performance",
    "稳定提升": "Steady improvement",
    "需要加强": "Needs reinforcement",
    "完成更多作业后再进行分析": "Complete more assignments for a more reliable analysis",
    "保持节奏，尝试提高综合题": "Keep the pace and challenge more comprehensive questions",
    "建议巩固错题题型": "Focus on consolidating question types you often get wrong",
    "优先补齐基础题型": "Prioritize strengthening foundational question types"
  };
  if (Object.prototype.hasOwnProperty.call(commonMap, raw)) return commonMap[raw];

  const weakRateMatch = raw.match(/^(单选|多选|判断|填空|简答|其他)题错误率偏高$/);
  if (weakRateMatch) {
    const typeMap = {
      "单选": "single-choice",
      "多选": "multiple-choice",
      "判断": "true/false",
      "填空": "fill-in-the-blank",
      "简答": "short-answer",
      "其他": "other"
    };
    const qType = typeMap[weakRateMatch[1]] || "specific";
    return `High error rate in ${qType} questions`;
  }

  const weakSpotMap = {
    "分数比较": "Fraction comparison",
    "分数计算": "Fraction operations",
    "应用题": "Word problems",
    "几何": "Geometry",
    "口算": "Mental arithmetic"
  };
  if (key === "weak_spot" && Object.prototype.hasOwnProperty.call(weakSpotMap, raw)) {
    return weakSpotMap[raw];
  }

  return raw;
}

function applyPageI18n() {
  if (i18n) i18n.applyDataI18n("studentHome", document);
  document.title = t("pageTitle");
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function renderErrorDistribution(stats) {
  const box = document.getElementById("errorDistChart");
  if (!box) return;
  const map = (stats && typeof stats === "object") ? stats : {};
  const keys = ["概念", "计算", "审题"];
  const labels = getLocale() === "en"
    ? { "概念": "Concept", "计算": "Computation", "审题": "Reading" }
    : { "概念": "概念", "计算": "计算", "审题": "审题" };
  const total = keys.reduce((s, k) => s + Number(map[k] || 0), 0);
  if (!total) {
    box.textContent = t("noData");
    return;
  }

  box.innerHTML = keys.map((k) => {
    const n = Number(map[k] || 0);
    const pct = Math.round((n / total) * 100);
    return `<div class="dist-row"><span>${labels[k]}</span>
      <progress value="${pct}" max="100" aria-label="${labels[k]}"></progress><span>${pct}%</span></div>`;
  }).join("");
}

let homeRequest = 0;
async function loadHome() {
  const request = ++homeRequest;
  const locale = getLocale();
  const box = document.getElementById("taskList");
  const error = document.getElementById("overviewError");
  const refresh = document.getElementById("btnRefreshTasks");
  refresh.disabled = true;
  setText("greeting", t("greeting") + document.getElementById("studentName").textContent);
  setText("today", new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "zh-CN", {dateStyle:"full"}).format(new Date()));
  studentMessage(box, shellText("loading"));
  error.hidden = true;
  setText("kpiTodo", "—");
  setText("kpiPractice", "—");
  let listLoaded = false;

  // Task links should be usable even if insights are still being calculated.
  const tasks = apiGet("/api/student/assignments").then(payload => {
    if (request !== homeRequest) return;
    const exercises = normalizeAssignments(payload).filter(item => item.resource_type === "exercise");
    const pending = exercises.filter(item => item.status !== "completed");
    listLoaded = true;
    setText("kpiTodo", pending.length);
    setText("kpiPractice", exercises.length - pending.length);
    renderExerciseList(box, pending, t("emptyList"));
  }).catch(() => {
    if (request === homeRequest) studentMessage(box, shellText("loadError"), loadHome);
  });
  const insights = apiGet(`/api/student/overview?lang=${encodeURIComponent(locale)}`).then(overview => {
    if (request !== homeRequest) return;
    if (!listLoaded) {
      setText("kpiTodo", overview.todo ?? "—");
      setText("kpiPractice", overview.completed ?? "—");
    }
    setText("kpiAccuracy", overview.avg_score_week ?? "—");
    setText("kpiExam", overview.latest_score ?? "—");
    setText("weakSpot", translateInsightValue(overview.analysis?.weak_spot, "weak_spot") || "—");
    setText("studyState", translateInsightValue(overview.analysis?.study_state, "study_state") || "—");
    setText("studyTip", translateInsightValue(overview.analysis?.study_tip, "study_tip") || "—");
    renderErrorDistribution(overview.student_profile?.error_type_stats || {});
  }).catch(() => {
    if (request !== homeRequest) return;
    error.hidden = false;
    studentMessage(error, shellText("loadError"), loadHome);
    for (const id of ["kpiAccuracy", "kpiExam", "weakSpot", "studyState", "studyTip", "errorDistChart"]) setText(id, "—");
  });
  await Promise.all([tasks, insights]);
  if (request === homeRequest) refresh.disabled = false;
}

function bindHomeEvents() {
  document.getElementById("btnQuickPractice")?.addEventListener("click", () => {
    window.location.href = "./practice.html";
  });
  document.getElementById("btnQuickExam")?.addEventListener("click", () => {
    window.location.href = "./review.html";
  });
  document.getElementById("btnRefreshTasks")?.addEventListener("click", loadHome);
}

document.addEventListener("DOMContentLoaded", () => {
  requireLogin();
  applySystemSettings();
  loadStudentProfile();
  applyPageI18n();
  loadHome();
  bindHomeEvents();
  if (i18n) {
    i18n.onLocaleChange(() => {
      applyPageI18n();
      loadHome();
    });
  }
});
