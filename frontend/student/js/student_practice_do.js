let currentPublishId = null;
let currentQuestions = [];
let assignmentStatus = "assigned";
let submissionStatus = "";
let currentAutoResult = {};
let currentAutoScore = null;
let currentTotalScore = null;
let reviewMode = false;
let saving = false;
let dirty = false;

const practiceDoDict = {
  zh: {
    pageTitle: "练习作业 · 学生端",
    btnBack: "返回",
    nextBlank: "定位未答题",
    progress: "已答 {done} / {total} 题",
    confirmBlank: "还有 {count} 道题未作答。确定要提交吗？",
    confirm: "提交后无法修改答案。确认提交吗？",
    unsaved: "答案有改动，离开前记得保存。",
    saved: "已保存",
    reviewFailed: "已提交，暂时无法读取批改详情，请稍后前往复习页面查看。",
    btnSave: "保存",
    btnSubmit: "提交",
    empty: "(空)",
    correct: "正确",
    wrong: "错误",
    partial: "不全对",
    pending: "待批改",
    tfTrue: "正确",
    tfFalse: "错误",
    analysis: "解析",
    correctAnswer: "正确答案",
    teacherScore: "老师评分",
    yourAnswer: "你的答案",
    autoScore: "自动得分",
    totalScore: "总分",
    submitted: "该作业已提交。",
    submittedWithMeta: "该作业已提交。{meta}",
    submittedHint: "可返回练习列表查看状态。",
    savedHint: "已保存，可继续作答后提交。",
    homework: "作业",
    status: "状态",
    loadFailed: "无法加载作业",
    saveFailed: "保存失败",
    submitFailed: "提交失败",
    graded: "已批改",
    multiFillHint: "多个空请按顺序输入，并用英文逗号分隔，例如：30,3"
  },
  en: {
    pageTitle: "Practice Assignment · Student",
    btnBack: "Back",
    nextBlank: "Find unanswered",
    progress: "{done} / {total} answered",
    confirmBlank: "{count} unanswered. Submit anyway?",
    confirm: "You can’t change answers after submitting. Submit now?",
    unsaved: "Unsaved answers. Save before leaving.",
    saved: "Saved",
    reviewFailed: "Submitted. Review details are unavailable. Please check Review later.",
    btnSave: "Save",
    btnSubmit: "Submit",
    empty: "(empty)",
    correct: "Correct",
    wrong: "Wrong",
    partial: "Partial",
    pending: "Pending review",
    tfTrue: "True",
    tfFalse: "False",
    analysis: "Explanation",
    correctAnswer: "Correct answer",
    teacherScore: "Teacher score",
    yourAnswer: "Your answer",
    autoScore: "Auto score",
    totalScore: "Total score",
    submitted: "This assignment has been submitted.",
    submittedWithMeta: "This assignment has been submitted. {meta}",
    submittedHint: "You can return to the list to check status.",
    savedHint: "Saved. You can continue and submit later.",
    homework: "Homework",
    status: "Status",
    loadFailed: "Unable to load assignment",
    saveFailed: "Save failed",
    submitFailed: "Submit failed",
    graded: "Graded",
    multiFillHint: "For multiple blanks, answer in order and separate with commas, e.g. 30,3"
  }
};
const i18n = window.I18N || null;
if (i18n) i18n.registerDict("studentPracticeDo", practiceDoDict);

function getLocale() {
  return i18n ? i18n.getLocale() : (localStorage.getItem("locale") || "zh");
}

function t(key) {
  if (i18n) return i18n.t("studentPracticeDo", key, key);
  const locale = getLocale();
  return (practiceDoDict[locale] && practiceDoDict[locale][key]) || practiceDoDict.zh[key] || key;
}

function applyPageI18n() {
  if (i18n) i18n.applyDataI18n("studentPracticeDo", document);
  document.title = t("pageTitle");
}

function getPublishId() {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("publish_id");
  const id = Number(raw || 0);
  return Number.isFinite(id) && id > 0 ? id : null;
}

function openBack() {
  window.location.href = "./practice.html";
}

function setTip(text) {
  const el = document.getElementById("exerciseTip");
  if (!el) return;
  el.textContent = text || "";
}

function formatReviewValue(value) {
  if (Array.isArray(value)) return value.join(", ");
  if (value == null) return "";
  return String(value);
}

function renderExercise(questions, draftAnswers) {
  const body = document.getElementById("exerciseBody");
  if (!body) return;
  if (!questions.length) {
    body.innerHTML = `<div style='color:#8a8f98;font-size:12px;'>${t("empty")}</div>`;
    return;
  }
  const draft = draftAnswers || {};
  const locked = assignmentStatus === "completed";
  body.innerHTML = questions.map((q, idx) => {
    const qid = q.id || `q${idx + 1}`;
    const type = (q.type || "").toLowerCase();
    const outcome = getDisplayResult(q, qid);
    const result = locked && ["pending","correct","partial","wrong"].includes(outcome) ? outcome : "";
    const statusTag = result ? `<span class="q-status ${result}">${result === "correct" ? t("correct") : (result === "wrong" ? t("wrong") : (result === "partial" ? t("partial") : t("pending")) )}</span>` : "";
    let inputHtml = "";
    if (type === "single" && Array.isArray(q.options)) {
      inputHtml = q.options.map((op, i) => {
        const label = String.fromCharCode(65 + i);
        const checked = draft[qid] === label ? "checked" : "";
        return `
          <label class="answer-option">
            <input type="radio" name="question-${idx}" aria-describedby="question-label-${idx}" value="${label}" ${checked} ${locked ? "disabled" : ""} /> ${label}. ${studentEscape(op)}
          </label>
        `;
      }).join("");
    } else if (type === "multi" && Array.isArray(q.options)) {
      const chosen = Array.isArray(draft[qid]) ? draft[qid] : [];
      inputHtml = q.options.map((op, i) => {
        const label = String.fromCharCode(65 + i);
        const checked = chosen.includes(label) ? "checked" : "";
        return `
          <label class="answer-option">
            <input type="checkbox" name="question-${idx}" aria-describedby="question-label-${idx}" value="${label}" ${checked} ${locked ? "disabled" : ""} /> ${label}. ${studentEscape(op)}
          </label>
        `;
      }).join("");
    } else if (type === "true_false") {
      const v = String(draft[qid] || "");
      inputHtml = `
        <label class="answer-option">
          <input type="radio" name="question-${idx}" aria-describedby="question-label-${idx}" value="true" ${v === "true" ? "checked" : ""} ${locked ? "disabled" : ""} /> ${t("tfTrue")}
        </label>
        <label class="answer-option">
          <input type="radio" name="question-${idx}" aria-describedby="question-label-${idx}" value="false" ${v === "false" ? "checked" : ""} ${locked ? "disabled" : ""} /> ${t("tfFalse")}
        </label>
      `;
    } else if (type === "fill") {
      const v = typeof draft[qid] === "string" ? draft[qid] : "";
      const hasMultipleBlanks = !locked && ((String(q.stem || "").match(/_{2,}|[（(]\s*[）)]/g) || []).length > 1);
      const placeholder = hasMultipleBlanks ? t("multiFillHint") : "";
      const hintHtml = hasMultipleBlanks ? `<div class="answer-hint">${t("multiFillHint")}</div>` : "";
      inputHtml = `<input type="text" name="question-${idx}" aria-labelledby="question-label-${idx}" class="answer-input" value="${studentEscape(v)}" placeholder="${placeholder}" ${locked ? "disabled" : ""} />${hintHtml}`;
    } else {
      const v = typeof draft[qid] === "string" ? draft[qid] : "";
      inputHtml = `<textarea name="question-${idx}" aria-labelledby="question-label-${idx}" class="answer-text" ${locked ? "readonly" : ""}>${studentEscape(v)}</textarea>`;
    }
    const analysisHtml = (reviewMode && q.analysis) ? `<div class="review-analysis">${t("analysis")}: ${studentEscape(q.analysis)}</div>` : "";
    const answerHtml = (reviewMode && q.answer != null) ? `<div class="review-meta">${t("correctAnswer")}: ${studentEscape(formatReviewValue(q.answer))}</div>` : "";
    const teacherScoreHtml = (reviewMode && q.teacher_score != null) ? `<div class="review-meta">${t("teacherScore")}: ${studentEscape(q.teacher_score)}</div>` : "";
    return `
      <div class="question-item">
        <div class="question-title" id="question-label-${idx}">${idx + 1}. ${studentEscape(q.stem)} ${statusTag}</div>
        ${reviewMode ? `<div class="review-meta">${t("yourAnswer")}: ${studentEscape(formatReviewValue(draft[qid])) || "--"}</div>` : ""}
        ${reviewMode && !["single","multi","true_false"].includes(type) ? "" : inputHtml}
        ${reviewMode ? answerHtml : ""}
        ${reviewMode ? teacherScoreHtml : ""}
        ${reviewMode ? analysisHtml : ""}
      </div>
    `;
  }).join("");
}

function getDisplayResult(q, qid) {
  const type = (q.type || "").toLowerCase();
  if (type === "short" || type === "essay") {
    const maxScore = Number(q.score || 0);
    if (q.teacher_score == null || Number.isNaN(Number(q.teacher_score))) {
      return currentAutoResult && currentAutoResult[qid] ? currentAutoResult[qid] : "pending";
    }
    const ts = Number(q.teacher_score || 0);
    if (ts <= 0) return "wrong";
    if (maxScore > 0 && ts < maxScore) return "partial";
    return "correct";
  }
  return currentAutoResult && currentAutoResult[qid] ? currentAutoResult[qid] : "pending";
}

function collectAnswers() {
  const answers = Object.create(null);
  currentQuestions.forEach((q, idx) => {
    const qid = q.id || `q${idx + 1}`;
    const type = (q.type || "").toLowerCase();
    if (type === "multi") {
      const checked = Array.from(document.querySelectorAll(`input[name='question-${idx}']:checked`)).map(i => i.value);
      answers[qid] = checked;
      return;
    }
    if (type === "single" || type === "true_false") {
      const val = document.querySelector(`input[name='question-${idx}']:checked`)?.value || "";
      answers[qid] = val;
      return;
    }
    const val = document.querySelector(`[name='question-${idx}']`)?.value || "";
    answers[qid] = val;
  });
  return answers;
}

function blankQuestions() {
  return Array.from(document.querySelectorAll("#exerciseBody .question-item")).filter(row =>
    !row.querySelector("input:checked") && !row.querySelector("textarea, input[type=text]")?.value.trim()
  );
}

function updateProgress() {
  const container = document.querySelector(".answer-progress");
  const total = currentQuestions.length;
  container.hidden = !total || assignmentStatus === "completed";
  if (container.hidden) return;
  const done = total - blankQuestions().length;
  const meter = document.getElementById("answerProgress");
  meter.max = total;
  meter.value = done;
  document.getElementById("answerCount").textContent = t("progress").replace("{done}", done).replace("{total}", total);
  document.getElementById("nextBlank").disabled = done === total || saving;
}

function updateActionState() {
  const done = assignmentStatus === "completed";
  const locked = saving || done || !currentQuestions.length;
  document.querySelector(".exercise-actions").hidden = done;
  document.getElementById("exerciseSave").disabled = locked;
  document.getElementById("exerciseSubmit").disabled = locked;
  document.querySelectorAll("#exerciseBody input, #exerciseBody textarea").forEach(input => {
    input.disabled = saving || done;
  });
  updateProgress();
  const status = submissionStatus === "pending_review" ? t("pending")
    : done ? t("graded") : assignmentStatus === "saved" ? t("saved") : "";
  document.getElementById("exerciseMeta").textContent = status;
  if (done) {
    const scoreText = typeof currentAutoScore === "number" ? `${t("autoScore")} ${currentAutoScore}` : "";
    const totalText = typeof currentTotalScore === "number" ? `${t("totalScore")} ${currentTotalScore}` : "";
    const meta = [scoreText, totalText].filter(Boolean).join(" · ");
    document.getElementById("exerciseMeta").textContent = [status, meta].filter(Boolean).join(" · ");
    setTip(meta ? t("submittedWithMeta").replace("{meta}", meta) : `${t("submitted")} ${t("submittedHint")}`);
  } else if (assignmentStatus === "saved") {
    setTip(t("savedHint"));
  } else {
    setTip("");
  }
}

async function loadExercise() {
  const publishId = getPublishId();
  if (!publishId) {
    openBack();
    return;
  }
  try {
    const data = await apiGet(`/api/student/exercises/${publishId}`);
    currentPublishId = publishId;
    currentQuestions = data.questions || [];
    assignmentStatus = data.assignment_status || "assigned";
    submissionStatus = data.submission_status || "";
    currentAutoResult = data.auto_result || {};
    currentAutoScore = data.auto_score;
    currentTotalScore = data.total_score;

    const title = document.getElementById("exerciseTitle");
    if (title) title.textContent = data.title || t("homework");
    if (assignmentStatus === "completed") {
      await loadReviewDetail(data.draft_answers || {});
    } else {
      reviewMode = false;
      renderExercise(currentQuestions, data.draft_answers || {});
      updateActionState();
    }
  } catch {
    studentMessage(document.getElementById("exerciseBody"), t("loadFailed"), loadExercise);
  }
}

async function loadReviewDetail(fallback) {
  if (!currentPublishId) return;
  try {
    const detail = await apiGet(`/api/student/review/${currentPublishId}`);
    reviewMode = true;
    submissionStatus = detail.status || submissionStatus;
    currentQuestions = detail.questions || [];
    currentAutoScore = detail.auto_score;
    currentTotalScore = detail.total_score;
    currentAutoResult = {};
    const draft = {};
    currentQuestions.forEach(q => {
      const qid = q.id;
      if (qid) {
        currentAutoResult[qid] = q.result || "";
        draft[qid] = q.student_answer;
      }
    });
    renderExercise(currentQuestions, draft);
    updateActionState();
  } catch {
    renderExercise(currentQuestions, fallback);
    updateActionState();
    setTip(t("reviewFailed"));
  }
}

async function persistExercise(submit) {
  if (saving || !currentPublishId || !currentQuestions.length || assignmentStatus === "completed") return;
  if (submit) {
    const count = blankQuestions().length;
    if (!window.confirm(count ? t("confirmBlank").replace("{count}", count) : t("confirm"))) return;
  }
  const answers = collectAnswers();
  saving = true;
  updateActionState();
  setTip(shellText("loading"));
  let message;
  try {
    const action = submit ? "submit" : "save";
    const res = await fetch(`/api/student/exercises/${currentPublishId}/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${getToken()}` },
      body: JSON.stringify({ answers })
    });
    const response = await res.json();
    if (!res.ok || response.code !== 0) {
      if (res.status === 401) redirectToLoginOnAuthError("401");
      throw new Error("Request failed");
    }
    dirty = false;
    if (!submit) {
      assignmentStatus = "saved";
      submissionStatus = "saved";
      return;
    }
    const data = response.data || {};
    assignmentStatus = "completed";
    submissionStatus = data.status || "graded";
    currentAutoResult = data.auto_result || {};
    currentAutoScore = data.auto_score;
    currentTotalScore = data.total_score;
    await loadReviewDetail(answers);
    if (!reviewMode) message = t("reviewFailed");
    document.querySelector(".exercise-card").scrollIntoView({block:"start"});
  } catch {
    message = t(submit ? "submitFailed" : "saveFailed");
  } finally {
    saving = false;
    updateActionState();
    if (message) setTip(message);
  }
}

function bindEvents() {
  document.getElementById("exerciseBody").addEventListener("input", () => {
    dirty = true;
    updateProgress();
    setTip(t("unsaved"));
  });
  document.getElementById("nextBlank").addEventListener("click", () => {
    const row = blankQuestions()[0];
    if (row) {
      row.scrollIntoView({block:"center"});
      row.querySelector("input, textarea")?.focus({preventScroll:true});
    }
  });
  window.addEventListener("beforeunload", event => {
    if (!dirty) return;
    event.preventDefault();
    event.returnValue = true;
  });
  document.getElementById("btnBack")?.addEventListener("click", openBack);
  document.getElementById("exerciseSave")?.addEventListener("click", () => persistExercise(false));
  document.getElementById("exerciseSubmit")?.addEventListener("click", () => persistExercise(true));
}

document.addEventListener("DOMContentLoaded", () => {
  requireLogin();
  applySystemSettings();
  loadStudentProfile();
  applyPageI18n();
  bindEvents();
  loadExercise();
  if (i18n) {
    i18n.onLocaleChange(() => {
      applyPageI18n();
      if (currentQuestions.length) {
        const draft = reviewMode
          ? Object.fromEntries(currentQuestions.map(q => [q.id, q.student_answer]))
          : collectAnswers();
        renderExercise(currentQuestions, draft);
      }
      updateActionState();
      if (dirty) setTip(t("unsaved"));
    });
  }
});
