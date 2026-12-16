let reviewList = [];
let currentPublishId = null;
let currentDetail = null;
let filteredList = [];

const reviewDict = {
  zh: {
    pageTitle: "复习 · 学生端",
    heroTitle: "复习与错题",
    heroSub: "已完成作业自动归档，可查看错题解析。",
    btnRefresh: "刷新",
    filterTitleLabel: "作业名称",
    filterTitlePlaceholder: "输入作业名称",
    btnFilter: "筛选",
    listTitle: "已完成作业",
    listSub: "点击查看错题与解析",
    toggleWrongOnly: "只看错题",
    empty: "暂无符合条件的作业", graded: "已批改",
    exercise: "练习",
    view: "查看",
    wrongTitle: "错题解析",
    noWrong: "暂无错题",
    totalScore: "总分",
    status: "状态",
    analysis: "解析",
    yourAnswer: "你的答案",
    correctAnswer: "正确答案",
    teacherScore: "老师评分",
    correct: "正确",
    wrong: "错误",
    partial: "不全对",
    pending: "待批改"
  },
  en: {
    pageTitle: "Review · Student",
    heroTitle: "Review & Wrong Answers",
    heroSub: "Completed assignments are archived for reviewing explanations.",
    btnRefresh: "Refresh",
    filterTitleLabel: "Assignment Title",
    filterTitlePlaceholder: "Enter assignment title",
    btnFilter: "Filter",
    listTitle: "Completed Assignments",
    listSub: "Click to view wrong answers and explanations",
    toggleWrongOnly: "Show wrong answers only",
    empty: "No matching assignments", graded: "Graded",
    exercise: "Exercise",
    view: "View",
    wrongTitle: "Wrong Answers Review",
    noWrong: "No wrong answers",
    totalScore: "Total score",
    status: "Status",
    analysis: "Explanation",
    yourAnswer: "Your answer",
    correctAnswer: "Correct answer",
    teacherScore: "Teacher score",
    correct: "Correct",
    wrong: "Wrong",
    partial: "Partial",
    pending: "Pending review"
  }
};
const i18n = window.I18N || null;
if (i18n) i18n.registerDict("studentReview", reviewDict);

function getLocale() {
  return i18n ? i18n.getLocale() : (localStorage.getItem("locale") || "zh");
}

function t(key) {
  if (i18n) return i18n.t("studentReview", key, key);
  const locale = getLocale();
  return (reviewDict[locale] && reviewDict[locale][key]) || reviewDict.zh[key] || key;
}

function applyPageI18n() {
  if (i18n) i18n.applyDataI18n("studentReview", document);
  document.title = t("pageTitle");
}

function renderList() {
  const box = document.getElementById("reviewList");
  if (!box) return;
  if (!filteredList.length) {
    studentMessage(box, t("empty"));
    return;
  }
  box.innerHTML = filteredList.map(item => {
    const active = currentPublishId === item.publish_id ? "active" : "";
    const meta = `${item.completed_at || item.created_at || ""}`;
    return `
      <div class="task-item ${active}" data-publish-id="${Number(item.publish_id)}">
        <div>
          <div class="task-title">${studentEscape(item.title || t("exercise"))}</div>
          <div class="task-meta">${studentEscape([item.class_name, meta].filter(Boolean).join(" · "))}</div>
        </div>
        <button class="btn">${t("view")}</button>
      </div>
    `;
  }).join("");

  box.querySelectorAll(".task-item .btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const row = e.target.closest(".task-item");
      const publishId = row?.getAttribute("data-publish-id");
      if (publishId) {
        loadDetail(Number(publishId));
        if (window.matchMedia("(max-width:900px)").matches) document.getElementById("reviewBody").closest(".card").scrollIntoView();
      }
    });
  });
}

function applyFilters() {
  const titleKw = (document.getElementById("reviewTitleKeyword")?.value || "").trim();
  filteredList = reviewList.filter(item => (item.title || "").toLowerCase().includes(titleKw.toLowerCase()));
  if (!filteredList.some(item => item.publish_id === currentPublishId)) {
    currentPublishId = null;
    currentDetail = null;
    renderDetail();
  }
  renderList();
  if (filteredList.length && !currentPublishId) {
    loadDetail(Number(filteredList[0].publish_id));
  }
}

function renderDetail() {
  const title = document.getElementById("reviewTitle");
  const meta = document.getElementById("reviewMeta");
  const body = document.getElementById("reviewBody");
  if (!body) return;
  if (!currentDetail) {
    if (title) title.textContent = t("wrongTitle");
    if (meta) meta.textContent = "—";
    studentMessage(body, t("empty"));
    return;
  }

  const onlyWrong = document.getElementById("toggleWrongOnly")?.checked;
  const questions = currentDetail.questions || [];
  const showList = questions.map((q, idx) => ({q, idx})).filter(({q}) =>
    !onlyWrong || ["wrong", "partial"].includes(getDisplayResult(q))
  );

  if (title) title.textContent = currentDetail.title || t("wrongTitle");
  if (meta) {
    const score = currentDetail.total_score != null ? `${t("totalScore")}: ${currentDetail.total_score}` : "";
    meta.textContent = [currentDetail.status ? `${t("status")}: ${currentDetail.status === "pending_review" ? t("pending") : t("graded")}` : "", score].filter(Boolean).join(" · ");
  }

  if (!showList.length) {
    studentMessage(body, t("noWrong"));
    return;
  }

  body.innerHTML = showList.map(({q, idx}) => {
    const analysis = q.analysis ? `<div class="review-analysis">${t("analysis")}: ${studentEscape(q.analysis)}</div>` : "";
    const studentAns = formatReviewValue(q.student_answer);
    const correctAns = formatReviewValue(q.answer);
    const teacherScore = q.teacher_score != null ? `<div class="review-meta">${t("teacherScore")}: ${studentEscape(q.teacher_score)}</div>` : "";
    const outcome = getDisplayResult(q);
    const result = ["correct","wrong","partial"].includes(outcome) ? outcome : "pending";
    const statusTag = result ? `<span class="q-status ${result}">${result === "correct" ? t("correct") : (result === "wrong" ? t("wrong") : (result === "partial" ? t("partial") : t("pending")) )}</span>` : "";
    return `
      <div class="review-item">
        <div class="question-title">${idx + 1}. ${studentEscape(q.stem)} ${statusTag}</div>
        <div class="review-meta">${t("yourAnswer")}: ${studentEscape(studentAns) || "--"}</div>
        <div class="review-meta">${t("correctAnswer")}: ${studentEscape(correctAns) || "--"}</div>
        ${teacherScore}
        ${analysis}
      </div>
    `;
  }).join("");
}

function formatReviewValue(value) {
  if (Array.isArray(value)) return value.join(", ");
  if (value == null) return "";
  return String(value);
}

function getDisplayResult(q) {
  const type = (q.type || "").toLowerCase();
  if (type === "short" || type === "essay") {
    const maxScore = Number(q.score || 0);
    if (q.teacher_score == null || Number.isNaN(Number(q.teacher_score))) return q.result || "pending";
    const ts = Number(q.teacher_score || 0);
    if (ts <= 0) return "wrong";
    if (maxScore > 0 && ts < maxScore) return "partial";
    return "correct";
  }
  return q.result || "pending";
}

async function loadList() {
  try {
    const assignmentsResp = await apiGet("/api/student/assignments");
    const assignments = normalizeAssignments(assignmentsResp);
    reviewList = (assignments || [])
      .filter(a => a.resource_type === "exercise")
      .filter(a => a.status === "completed");
    const selected = currentPublishId;
    applyFilters();
    if (selected && selected === currentPublishId) loadDetail(selected);
  } catch {
    reviewList = [];
    filteredList = [];
    currentPublishId = null;
    currentDetail = null;
    renderDetail();
    studentMessage(document.getElementById("reviewList"), shellText("loadError"), loadList);
  }
}

async function loadDetail(publishId) {
  currentPublishId = publishId;
  renderList();
  try {
    const detail = await apiGet(`/api/student/review/${publishId}`);
    if (currentPublishId !== publishId) return;
    currentDetail = detail;
    renderDetail();
  } catch {
    if (currentPublishId !== publishId) return;
    currentDetail = null;
    renderDetail();
    studentMessage(document.getElementById("reviewBody"), shellText("loadError"), () => loadDetail(publishId));
  }
}

function bindEvents() {
  document.getElementById("btnRefreshReview")?.addEventListener("click", loadList);
  document.getElementById("reviewTitleKeyword")?.addEventListener("keydown", e => { if (e.key === "Enter") applyFilters(); });
  document.getElementById("btnReviewSearch")?.addEventListener("click", applyFilters);
  document.getElementById("toggleWrongOnly")?.addEventListener("change", renderDetail);
}

document.addEventListener("DOMContentLoaded", () => {
  requireLogin();
  applySystemSettings();
  loadStudentProfile();
  applyPageI18n();
  bindEvents();
  loadList();
  if (i18n) {
    i18n.onLocaleChange(() => {
      applyPageI18n();
      applyFilters();
      renderDetail();
    });
  }
});
