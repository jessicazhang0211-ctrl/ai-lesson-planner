const lessonDict = {
  zh: {
    lessonTitle: "教案生成",
    lessonSub: "输入课题即可生成教案，也可以补充教学目标与活动。",
    basicInfo: "基本信息",
    grade: "年级",
    subject: "学科",
    topic: "课题",
    duration: "课时",
    lessonCount: "节数",
    teachingDesign: "教学目标、重难点与活动（选填）",
    objectives: "教学目标",
    keyPoints: "重难点",
    activities: "教学活动",
    generate: "生成教案",
    clear: "清空",
    hint: "按 Ctrl / ⌘ + Enter 生成。多节教案将逐节保存，可在历史记录中分别编辑。",
    example: "填入示例",
    replace: "用示例替换当前备课表单？已生成的教案不会改变。",
    history: "最近教案",
    refresh: "刷新",
    before: "修改前",
    after: "修改后",
    selectLesson: "请从最近教案中选择单节教案，再保存修改。",
    confirmRollback: "将此教案恢复到选中的版本？",
    exampleData: ["分数的初步认识", "能用图形和数字描述一个整体的二分之一、四分之一。", "区分平均分与任意分，说明分母的含义。", "折纸分组探究，画图表示分数，最后独立完成两道判断题。"],
    preview: "预览",
    copy: "复制",
    save: "保存",
    downloadPdf: "下载 PDF",
    downloadWord: "下载 Word",
    emptyTitle: "还没有内容",
    emptySub: "输入课题后点击“生成教案”。",
    copied: "已复制到剪贴板",
    saved: "已保存",
    saveFail: "保存失败",
    required: "请至少填写课题",
    generating: "生成中，请稍候...",
    generateFail: "生成失败",
    unknownError: "未知错误",
    networkError: "网络错误",
    emptyHistory: "(空)",
    lessonUnit: "节",
    minuteUnit: "分钟",
    teacherLabel: "执教者",
    includeReview: "根据作业反馈设计复习课",
    includeReviewHint: "勾选后，生成时会参考同课题已批改作业分析。",
    reviewLessonTag: "复习",
    pdfFontError: "PDF 导出组件加载失败，请刷新后重试。",
    defaultPlanTitle: "教案"
    ,
    reviewNeeded: "需复核",
    versionHistory: "版本历史",
    diffView: "查看差异",
    diffModeUnified: "统一视图",
    diffModeSplit: "并排视图",
    diffFilterPlaceholder: "按关键词筛选差异",
    rollback: "回滚",
    rollbackOk: "已回滚到目标版本",
    rollbackFail: "回滚失败",
    diffEmpty: "暂无差异内容"
  },
  en: {
    lessonTitle: "Lesson Planner",
    lessonSub: "Fill in the lesson context and generate a structured lesson plan.",
    basicInfo: "Basic info",
    grade: "Grade",
    subject: "Subject",
    topic: "Topic",
    duration: "Duration",
    lessonCount: "Lessons",
    teachingDesign: "Goals, key points and activities (optional)",
    objectives: "Objectives",
    keyPoints: "Key points & difficulties",
    activities: "Activities",
    generate: "Generate",
    clear: "Clear",
    hint: "Press Ctrl / ⌘ + Enter to generate. Multi-session plans are saved individually. Edit each in recent lessons.",
    example: "Try an example",
    replace: "Replace the planning form with an example? Your lesson preview will stay as it is.",
    history: "Recent lessons",
    refresh: "Refresh",
    before: "Before",
    after: "After",
    selectLesson: "Open an individual session from recent lessons before saving.",
    confirmRollback: "Restore this lesson to the selected version?",
    exampleData: ["Introduction to fractions", "Show halves and quarters of a whole with diagrams and numbers.", "Distinguish equal from unequal parts and explain the denominator.", "Fold paper in pairs, draw fractions and finish with two individual questions."],
    preview: "Preview",
    copy: "Copy",
    save: "Save",
    downloadPdf: "Download PDF",
    downloadWord: "Download Word",
    emptyTitle: "No content yet",
    emptySub: "Fill in the form and click “Generate”.",
    copied: "Copied",
    saved: "Saved",
    saveFail: "Save failed",
    required: "Please fill in at least the topic",
    generating: "Generating, please wait...",
    generateFail: "Generation failed",
    unknownError: "Unknown error",
    networkError: "Network error",
    emptyHistory: "(empty)",
    lessonUnit: " lessons",
    minuteUnit: " mins",
    teacherLabel: "Teacher",
    includeReview: "Create a review lesson",
    includeReviewHint: "Use feedback from graded work on this topic.",
    reviewLessonTag: "Review",
    pdfFontError: "Could not load PDF tools. Please refresh and try again.",
    defaultPlanTitle: "Lesson Plan"
    ,
    reviewNeeded: "Needs Review",
    versionHistory: "Version History",
    diffView: "View Diff",
    diffModeUnified: "Unified",
    diffModeSplit: "Split",
    diffFilterPlaceholder: "Filter diff by keyword",
    rollback: "Rollback",
    rollbackOk: "Rolled back to target version",
    rollbackFail: "Rollback failed",
    diffEmpty: "No diff content"
  }
};

const PDF_FONT_FAMILY = "SanJiZiHaiSongGBK";

function getLocale() {
  return localStorage.getItem("locale") || "zh";
}

function toEnglishGrade(raw) {
  const map = {
    "1年级": "Grade 1",
    "2年级": "Grade 2",
    "3年级": "Grade 3",
    "4年级": "Grade 4",
    "5年级": "Grade 5",
    "6年级": "Grade 6",
    "初一": "Junior 1",
    "初二": "Junior 2",
    "初三": "Junior 3",
    "小学一年级": "Grade 1",
    "小学二年级": "Grade 2",
    "小学三年级": "Grade 3",
    "小学四年级": "Grade 4",
    "小学五年级": "Grade 5",
    "小学六年级": "Grade 6"
  };
  return map[raw] || raw;
}

function toEnglishSubject(raw) {
  const map = {
    "语文": "Chinese",
    "数学": "Math",
    "英语": "English",
    "科学": "Science"
  };
  return map[raw] || raw;
}

function displayGradeForLocale(raw) {
  return getLocale() === "en" ? toEnglishGrade(raw || "") : (raw || "");
}

function displaySubjectForLocale(raw) {
  return getLocale() === "en" ? toEnglishSubject(raw || "") : (raw || "");
}

function normalizeLessonInputForLocale(input) {
  const locale = getLocale();
  if (locale !== "en") return input;
  return {
    ...input,
    grade: toEnglishGrade(input.grade),
    subject: toEnglishSubject(input.subject)
  };
}

function applyLessonLang() {
  const lang = getLocale();
  const t = lessonDict[lang];

  document.querySelectorAll("[data-i18n-page]").forEach(el => {
    const key = el.getAttribute("data-i18n-page");
    if (t[key]) el.textContent = t[key];
  });

  document.querySelectorAll("[data-i18n-page-placeholder]").forEach(el => {
    const key = el.getAttribute("data-i18n-page-placeholder");
    if (t[key]) el.setAttribute("placeholder", t[key]);
  });

  const gradeSel = document.getElementById("grade");
  if (gradeSel) {
    const zhGrades = ["小学一年级", "小学二年级", "小学三年级", "小学四年级", "小学五年级", "小学六年级", "初一", "初二", "初三"];
    const enGrades = ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6", "Junior 1", "Junior 2", "Junior 3"];
    Array.from(gradeSel.options).forEach((opt, idx) => {
      if (idx < zhGrades.length) opt.textContent = lang === "en" ? enGrades[idx] : zhGrades[idx];
    });
  }

  const subjectSel = document.getElementById("subject");
  if (subjectSel) {
    const zhMap = { "语文": "语文", "数学": "数学", "英语": "英语", "科学": "科学" };
    const enMap = { "语文": "Chinese", "数学": "Math", "英语": "English", "科学": "Science" };
    Array.from(subjectSel.options).forEach((opt) => {
      opt.textContent = lang === "en" ? (enMap[opt.value] || opt.value) : (zhMap[opt.value] || opt.value);
    });
  }

  const durationSel = document.getElementById("duration");
  if (durationSel) {
    Array.from(durationSel.options).forEach((opt) => {
      opt.textContent = lang === "en" ? `${opt.value} min` : `${opt.value} 分钟`;
    });
  }

  const topicInput = document.getElementById("topic");
  if (topicInput) topicInput.placeholder = lang === "en" ? "e.g. Introduction to Fractions" : "例如：分数的初步认识";

  const objectivesInput = document.getElementById("objectives");
  if (objectivesInput) objectivesInput.placeholder = lang === "en" ? "Knowledge / skills / affective goals (brief)" : "知识目标/能力目标/情感目标（可简写）";

  const keyPointsInput = document.getElementById("keyPoints");
  if (keyPointsInput) keyPointsInput.placeholder = lang === "en" ? "What are the key points and difficulties?" : "重点、难点分别是什么？";

  const activitiesInput = document.getElementById("activities");
  if (activitiesInput) activitiesInput.placeholder = lang === "en" ? "e.g. Warm-up - Teaching - Practice - Summary - Homework" : "例如：导入—新授—练习—总结—作业";
}

function val(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

function checked(id) {
  const el = document.getElementById(id);
  return !!(el && el.checked);
}

function templatePlan(input) {
  const lang = getLocale();

  // 简单模板（你后面接 AI：把 input 发给后端即可）
  if (lang === "en") {
    return `Lesson Plan (Template)

1. Basic Info
- Grade: ${input.grade}
- Subject: ${input.subject}
- Topic: ${input.topic}
- Duration: ${input.duration} mins

2. Objectives
${input.objectives || "- (To be completed)"}

3. Key Points & Difficulties
${input.keyPoints || "- (To be completed)"}

4. Teaching Process (Suggested)
${input.activities || `- Warm-up (5 mins)
- Presentation (15 mins)
- Practice (15 mins)
- Summary (3 mins)
- Homework (2 mins)`}

5. Assessment
- Quick check questions
- Exit ticket / short quiz

6. Homework
- Practice task aligned to key points
`;
  }

  return `教案（模板）

一、基本信息
- 年级：${input.grade}
- 学科：${input.subject}
- 课题：${input.topic}
- 课时：${input.duration} 分钟

二、教学目标
${input.objectives || "（待补充：知识/能力/情感目标）"}

三、重难点
${input.keyPoints || "（待补充：重点与难点）"}

四、教学过程（建议）
${input.activities || `1）导入（5分钟）：情境/提问引出主题
2）新授（15分钟）：概念讲解+示例演示
3）练习（15分钟）：分层练习/小组活动
4）总结（3分钟）：回顾要点
5）作业（2分钟）：巩固提升`}

五、评价与反馈
- 课堂提问/随堂练习
- 观察学生参与度与错误点记录

六、作业设计
- 基础题：巩固概念
- 提升题：迁移应用
`;
}

function setOutput(text) {
  const out = document.getElementById("output");
  const empty = document.getElementById("emptyState");
  const raw = text || "";
  out.dataset.rawText = raw;
  renderLatexOutput(raw);
  empty.style.display = text ? "none" : "flex";
}

function setReviewBadge(needReview, reasons = []) {
  const badge = document.getElementById("reviewBadge");
  if (!badge) return;
  const locale = getLocale();
  if (!needReview) {
    badge.style.display = "none";
    badge.title = "";
    return;
  }
  badge.style.display = "inline-flex";
  badge.textContent = lessonDict[locale].reviewNeeded;
  if (Array.isArray(reasons) && reasons.length > 0) {
    badge.title = reasons.join("; ");
  } else {
    badge.title = "";
  }
}

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderLatexOutput(rawText) {
  const out = document.getElementById("output");
  if (!out) return;

  const safe = escapeHtml(rawText).replace(/\n/g, "<br>");
  out.innerHTML = safe;

  if (typeof window.renderMathInElement !== "function") return;
  try {
    window.renderMathInElement(out, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "$", right: "$", display: false },
        { left: "\\(", right: "\\)", display: false }
      ],
      throwOnError: false,
      strict: "ignore"
    });
  } catch {
    out.innerHTML = safe;
  }
}

function tryParseJsonObject(raw) {
  if (!raw || typeof raw !== "string") return null;
  const s = raw.trim();
  if (!s.startsWith("{") || !s.endsWith("}")) return null;
  try {
    const obj = JSON.parse(s);
    return (obj && typeof obj === "object" && !Array.isArray(obj)) ? obj : null;
  } catch {
    return null;
  }
}

function formatKvLine(label, value) {
  function readable(item) {
    if (Array.isArray(item)) return item.map(readable).filter(Boolean).join(" · ");
    if (item && typeof item === "object") {
      return Object.entries(item).map(([k, v]) => k + " — " + readable(v)).join("\n  ");
    }
    return String(item ?? "").trim();
  }
  const v = readable(value);
  return v ? `- ${label}：${v}` : "";
}

function formatLessonJsonToDocText(obj, locale = getLocale()) {
  const isEn = locale === "en";
  const lines = [];
  const title = obj.lesson_title || obj.title || obj.topic || lessonDict[locale].defaultPlanTitle;
  lines.push(String(title));
  lines.push(`${lessonDict[locale].teacherLabel}: ${isEn ? "[Your Name]" : "[您的姓名]"}`);
  lines.push("");

  const objectivesList = Array.isArray(obj.learning_objectives)
    ? obj.learning_objectives
    : (Array.isArray(obj.objectives) ? obj.objectives : []);
  const sequenceList = Array.isArray(obj.teaching_sequence)
    ? obj.teaching_sequence
    : (Array.isArray(obj.steps)
      ? obj.steps.map((s, idx) => ({
          phase: (s && s.title) ? s.title : (isEn ? `Step ${idx + 1}` : `环节${idx + 1}`),
          teacher_actions: (s && s.content) ? [String(s.content)] : [],
          student_activities: [],
          assessment_opportunities: [],
          purpose: "",
          duration_minutes: "",
        }))
      : []);
  const exerciseList = Array.isArray(obj.exercises) ? obj.exercises : [];

  lines.push(isEn ? "I. Basic Information" : "一、 基本信息");
  [
    formatKvLine(isEn ? "Grade" : "年级", obj.year_group),
    formatKvLine(isEn ? "Subject" : "学科", obj.subject),
    formatKvLine(isEn ? "Topic" : "课题", obj.topic),
    formatKvLine(isEn ? "Subtopic" : "子课题", obj.subtopic),
    formatKvLine(isEn ? "Duration" : "课时", obj.duration_minutes ? `${obj.duration_minutes}${isEn ? " min" : "分钟"}` : ""),
    formatKvLine(isEn ? "Lesson type" : "课程类型", obj.lesson_type),
    formatKvLine(isEn ? "Difficulty" : "难度", obj.difficulty_level)
  ].filter(Boolean).forEach(x => lines.push(x));
  lines.push("");

  lines.push(isEn ? "II. Teaching Objectives" : "二、 教学目标");
  objectivesList.forEach((x, i) => lines.push(`${i + 1}. ${x}`));
  if (objectivesList.length === 0) {
    lines.push(isEn ? "- N/A" : "- 无");
  }
  lines.push("");

  lines.push(isEn ? "III. Key and Difficult Points" : "三、 重难点");
  const misconceptions = Array.isArray(obj.anticipated_misconceptions) ? obj.anticipated_misconceptions : [];
  if (misconceptions.length) {
    lines.push(isEn ? "Common misconceptions and corrections:" : "教学难点与易错点：");
    misconceptions.forEach((m, i) => {
      const issue = (m && m.issue) ? m.issue : "";
      const response = (m && m.response) ? m.response : "";
      if (issue) lines.push(`${i + 1}. ${issue}`);
      if (response) lines.push(`   - ${isEn ? "Correction" : "纠正策略"}: ${response}`);
    });
  } else {
    lines.push(isEn ? "- N/A" : "- 无");
  }
  lines.push("");

  lines.push(isEn ? "IV. Teaching Process" : "四、 教学过程");
  const seq = sequenceList;
  if (seq.length) {
    seq.forEach((step, idx) => {
      const phase = step.phase || (isEn ? `Step ${idx + 1}` : `环节${idx + 1}`);
      const mins = step.duration_minutes ? (isEn ? ` (${step.duration_minutes} min)` : `（${step.duration_minutes}分钟）`) : "";
      lines.push(`${idx + 1}. ${phase}${mins}`);
      if (step.purpose) lines.push(`- ${isEn ? "Purpose" : "目标"}: ${step.purpose}`);
      (step.teacher_actions || []).forEach(x => lines.push(`- ${isEn ? "Teacher action" : "教师活动"}: ${x}`));
      (step.student_activities || []).forEach(x => lines.push(`- ${isEn ? "Student activity" : "学生活动"}: ${x}`));
      (step.assessment_opportunities || []).forEach(x => lines.push(`- ${isEn ? "Assessment" : "评价点"}: ${x}`));
    });
  } else {
    lines.push(isEn ? "- N/A" : "- 无");
  }
  lines.push("");

  lines.push(isEn ? "V. Assessment and Feedback" : "五、 评价与反馈");
  const afl = obj.assessment_for_learning || {};
  const standardKeys = new Set(["informal_questioning", "live_visual_checks", "observation", "worksheet_evidence", "spoken_reasoning"]);
  for (const [key, value] of Object.entries(afl)) {
    if (!standardKeys.has(key)) lines.push(formatKvLine(key.replaceAll("_", " "), value));
  }
  [
    formatKvLine(isEn ? "Questioning" : "随堂提问", afl.informal_questioning),
    formatKvLine(isEn ? "Visual checks" : "可视化检查", afl.live_visual_checks),
    formatKvLine(isEn ? "Observation" : "课堂观察", afl.observation),
    formatKvLine(isEn ? "Worksheet evidence" : "练习证据", afl.worksheet_evidence),
    formatKvLine(isEn ? "Spoken reasoning" : "口头表达", afl.spoken_reasoning)
  ].filter(Boolean).forEach(x => lines.push(x));
  if (!Object.keys(afl).length) lines.push(isEn ? "- N/A" : "- 无");
  lines.push("");

  lines.push(isEn ? "VI. Homework Design" : "六、 作业设计");
  const hw = obj.homework || {};
  [
    formatKvLine(isEn ? "Core task" : "基础作业", hw.main_task),
    formatKvLine(isEn ? "Written reflection" : "书面反思", hw.written_reflection),
    formatKvLine(isEn ? "Extension task" : "拓展任务", hw.extension)
  ].filter(Boolean).forEach(x => lines.push(x));
  if (exerciseList.length) {
    exerciseList.forEach((ex, i) => {
      const q = (ex && ex.question) ? String(ex.question) : "";
      const a = (ex && ex.answer) ? String(ex.answer) : "";
      if (!q && !a) return;
      lines.push(`${i + 1}. ${q || (isEn ? "Question" : "题目")}`);
      if (a) lines.push(`   - ${isEn ? "Answer" : "参考答案"}: ${a}`);
    });
  }
  if (!Object.keys(hw).length && exerciseList.length === 0) lines.push(isEn ? "- N/A" : "- 无");
  lines.push("");

  lines.push(isEn ? "VII. Teaching Resources" : "七、 教学资源展示");
  const resources = Array.isArray(obj.resources_summary) ? obj.resources_summary : [];
  if (resources.length) {
    lines.push(isEn ? "Classroom resources:" : "课堂资源：");
    resources.forEach((x, i) => lines.push(`${i + 1}. ${x}`));
  }
  const ext = Array.isArray(obj.external_resources) ? obj.external_resources : [];
  if (ext.length) {
    lines.push(isEn ? "External resources:" : "外部资源：");
    ext.forEach((r, i) => {
      const titleText = (r && r.title) ? r.title : (isEn ? `Resource ${i + 1}` : `资源${i + 1}`);
      lines.push(`${i + 1}. ${titleText}`);
      if (r && r.type) lines.push(`   - ${isEn ? "Type" : "类型"}: ${r.type}`);
      if (r && r.url) lines.push(`   - ${isEn ? "URL" : "链接"}: ${r.url}`);
      if (r && r.description) lines.push(`   - ${isEn ? "Description" : "说明"}: ${r.description}`);
      if (r && r.suggested_use) lines.push(`   - ${isEn ? "Suggested use" : "使用建议"}: ${r.suggested_use}`);
    });
  }
  if (!resources.length && !ext.length) lines.push(isEn ? "- N/A" : "- 无");

  return lines.join("\n").trim();
}

function setOutputFromAny(rawText, rawJsonObj) {
  const toDisplayText = () => {
    if (rawJsonObj && typeof rawJsonObj === "object") {
      return formatLessonJsonToDocText(rawJsonObj);
    }
    const parsed = tryParseJsonObject(rawText);
    if (parsed) {
      return formatLessonJsonToDocText(parsed);
    }
    return rawText || "";
  };

  setOutput(toDisplayText());
}

function getDisplayTextFromAny(rawText, rawJsonObj) {
  if (rawJsonObj && typeof rawJsonObj === "object") {
    return formatLessonJsonToDocText(rawJsonObj);
  }
  const parsed = tryParseJsonObject(rawText);
  if (parsed) {
    return formatLessonJsonToDocText(parsed);
  }
  return rawText || "";
}

function buildProgressiveLessonStages(lessonCount) {
  const locale = getLocale();
  const total = Math.max(1, Number(lessonCount) || 1);
  if (total <= 1) return [locale === "en" ? "Single Lesson" : "单课时"];

  const zhPhases = ["概念导入", "基础理解", "方法建构", "例题训练", "巩固提升", "综合应用", "查漏补缺", "复盘评估", "拓展提升"];
  const enPhases = ["Concept Intro", "Basic Understanding", "Method Building", "Worked Examples", "Consolidation", "Integrated Practice", "Gap Fix", "Review", "Extension"];

  const out = [];
  for (let i = 0; i < total; i += 1) {
    const part = (locale === "en" ? enPhases[i] : zhPhases[i]) || (locale === "en" ? `Part ${i + 1}` : `第${i + 1}部分`);
    out.push(part);
  }
  return out;
}

async function requestLessonGeneration(input) {
  const token = getToken();
  if (!token) throw new Error("missing token");
  const res = await fetch(`${API_BASE}/api/lesson/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({ ...input, lang: getLocale() })
  });
  const data = await res.json().catch(() => ({}));
  if (isAuthInvalidResponse(res, data)) {
    handleAuthExpired();
    return { authExpired: true };
  }
  return {
    ok: Boolean(res.ok && data.code === 0),
    detail: data.message || lessonDict[getLocale()].unknownError,
    payload: data.data || null
  };
}

function getOutputText() {
  const out = document.getElementById("output");
  return out ? (out.dataset.rawText || out.textContent || "") : "";
}

const API_BASE = "";

function getToken(){
  return localStorage.getItem('auth_token') || '';
}

function isAuthInvalidResponse(res, data) {
  if (!res || res.status !== 401) return false;
  const msg = (data && data.message) ? String(data.message).toLowerCase() : "";
  return msg.includes("invalid or expired token") || msg.includes("missing token");
}

function handleAuthExpired() {
  const locale = getLocale();
  localStorage.removeItem("auth_token");
  localStorage.removeItem("login_user");
  alert(locale === "en" ? "Session expired. Please log in again." : "登录已过期，请重新登录。");
  window.location.href = "../login.html";
}

function getCurrentUserName() {
  const locale = getLocale();
  try {
    const user = JSON.parse(localStorage.getItem("login_user") || "{}");
    return (user.name || user.nickname || user.email || (locale === "en" ? "[Your Name]" : "[您的姓名]")).trim();
  } catch {
    return locale === "en" ? "[Your Name]" : "[您的姓名]";
  }
}

function buildLessonMainTitle(grade, subject, topic) {
  const locale = getLocale();
  const g = (locale === "en" ? toEnglishGrade(grade || "") : (grade || "")).trim();
  const s = (locale === "en" ? toEnglishSubject(subject || "") : (subject || "")).trim();
  const t = (topic || "").trim();
  if (!t) return lessonDict[locale].defaultPlanTitle;
  if (locale === "en") return `${g} ${s} ${t} Lesson Plan`.replace(/\s+/g, " ").trim();
  const topicPart = (t.startsWith("《") && t.endsWith("》")) ? t : `《${t}》`;
  return `${g}${s}${topicPart}教案`;
}

async function apiUpdateLesson(lessonId, content) {
  const token = getToken();
  if (!token) throw new Error("missing token");
  const res = await fetch(`${API_BASE}/api/lesson/${lessonId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({ content })
  });
  const data = await res.json().catch(()=> ({}));
  if (isAuthInvalidResponse(res, data)) {
    handleAuthExpired();
    throw new Error("auth expired");
  }
  if (!res.ok || data.code !== 0) throw new Error(data.message || "save failed");
  return data.data;
}

async function apiLessonVersions(lessonId) {
  const token = getToken();
  if (!token) throw new Error("missing token");
  const res = await fetch(`${API_BASE}/api/lesson/${lessonId}/versions`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  const data = await res.json().catch(()=>({}));
  if (isAuthInvalidResponse(res, data)) {
    handleAuthExpired();
    throw new Error("auth expired");
  }
  if (!res.ok || data.code !== 0) throw new Error(data.message || "versions failed");
  return data.data || {};
}

async function apiRollbackLesson(lessonId, targetVersion) {
  const token = getToken();
  if (!token) throw new Error("missing token");
  const res = await fetch(`${API_BASE}/api/lesson/${lessonId}/rollback`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({ target_version: Number(targetVersion) })
  });
  const data = await res.json().catch(()=>({}));
  if (isAuthInvalidResponse(res, data)) {
    handleAuthExpired();
    throw new Error("auth expired");
  }
  if (!res.ok || data.code !== 0) throw new Error(data.message || "rollback failed");
  return data.data;
}

async function apiLessonVersionDetail(lessonId, logId) {
  const token = getToken();
  if (!token) throw new Error("missing token");
  const res = await fetch(`${API_BASE}/api/lesson/${lessonId}/versions/${logId}`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  const data = await res.json().catch(()=>({}));
  if (isAuthInvalidResponse(res, data)) {
    handleAuthExpired();
    throw new Error("auth expired");
  }
  if (!res.ok || data.code !== 0) throw new Error(data.message || "version detail failed");
  return data.data || {};
}

let currentDiffDetail = null;
let currentDisplayDiff = null;

function _versionBody(raw) {
  let text = String(raw || "").replace(/\r\n?/g, "\n").trim();
  const header = text.match(/^__META__(.*?)__\n/s);
  if (header) {
    try {
      JSON.parse(header[1]);
      text = text.slice(header[0].length).trim();
    } catch { /* Preserve content if this is not a valid metadata header. */ }
  }
  return text;
}

function _compareLessonLines(before, after) {
  const left = before ? before.split("\n") : [];
  const right = after ? after.split("\n") : [];
  const result = [];
  let prefix = 0;
  while (prefix < left.length && prefix < right.length && left[prefix] === right[prefix]) {
    result.push({ type: "equal", text: left[prefix++] });
  }
  let suffix = 0;
  while (suffix < left.length - prefix && suffix < right.length - prefix
    && left[left.length - suffix - 1] === right[right.length - suffix - 1]) suffix++;
  const a = left.slice(prefix, left.length - suffix);
  const b = right.slice(prefix, right.length - suffix);
  // Bound comparison memory for unusually large imported documents.
  if (a.length * b.length > 1000000) {
    a.forEach(text => result.push({ type: "del", text }));
    b.forEach(text => result.push({ type: "add", text }));
  } else {
    const columns = b.length + 1;
    const lengths = new Uint32Array((a.length + 1) * columns);
    for (let i = a.length - 1; i >= 0; i--) {
      for (let j = b.length - 1; j >= 0; j--) {
        lengths[i * columns + j] = a[i] === b[j]
          ? 1 + lengths[(i + 1) * columns + j + 1]
          : Math.max(lengths[(i + 1) * columns + j], lengths[i * columns + j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < a.length || j < b.length) {
      if (i < a.length && j < b.length && a[i] === b[j]) {
        result.push({ type: "equal", text: a[i] });
        i++; j++;
      } else if (i < a.length && (j === b.length || lengths[(i + 1) * columns + j] >= lengths[i * columns + j + 1])) {
        result.push({ type: "del", text: a[i++] });
      } else {
        result.push({ type: "add", text: b[j++] });
      }
    }
  }
  left.slice(left.length - suffix).forEach(text => result.push({ type: "equal", text }));
  return result;
}

function _getDisplayDiff(detail) {
  const locale = getLocale();
  if (currentDisplayDiff?.detail === detail && currentDisplayDiff.locale === locale) return currentDisplayDiff;
  const beforeBody = _versionBody(detail?.before_content);
  const afterBody = _versionBody(detail?.after_content);
  // Match the language of saved document headings even if the UI language changed.
  const documentLocale = [afterBody, beforeBody].map(text => {
    if (/^二、\s*教学目标/m.test(text)) return "zh";
    if (/^II\.\s*Teaching Objectives/m.test(text)) return "en";
    return null;
  }).find(Boolean) || locale;
  const display = text => {
    const parsed = tryParseJsonObject(text);
    return (parsed ? formatLessonJsonToDocText(parsed, documentLocale) : text).replace(/\r\n?/g, "\n").trim();
  };
  const operations = _compareLessonLines(display(beforeBody), display(afterBody));
  const rows = [];
  for (let i = 0; i < operations.length;) {
    const op = operations[i];
    if (op.type === "equal") {
      rows.push({ before: op.text, after: op.text, beforeType: "equal", afterType: "equal" });
      i++;
      continue;
    }
    const removed = [];
    const added = [];
    while (i < operations.length && operations[i].type !== "equal") {
      const next = operations[i++];
      (next.type === "del" ? removed : added).push(next.text);
    }
    for (let j = 0; j < Math.max(removed.length, added.length); j++) {
      rows.push({ before: removed[j] ?? "", after: added[j] ?? "", beforeType: j < removed.length ? "del" : "equal", afterType: j < added.length ? "add" : "equal" });
    }
  }
  const visible = new Set();
  operations.forEach((op, index) => {
    if (op.type !== "equal") {
      for (let i = Math.max(0, index - 3); i <= Math.min(operations.length - 1, index + 3); i++) visible.add(i);
    }
  });
  const unified = [];
  let previous = -1;
  Array.from(visible).sort((a, b) => a - b).forEach(index => {
    if (previous >= 0 && index > previous + 1) unified.push("…");
    const op = operations[index];
    unified.push(`${op.type === "del" ? "-" : op.type === "add" ? "+" : " "}${op.text}`);
    previous = index;
  });
  currentDisplayDiff = { detail, locale, rows, unified };
  return currentDisplayDiff;
}

function _filteredLines(lines, keyword) {
  const arr = Array.isArray(lines) ? lines : [];
  const kw = String(keyword || "").trim().toLowerCase();
  if (!kw) return arr;
  return arr.filter((x) => String(x || "").toLowerCase().includes(kw));
}

function _escape(s) {
  return escapeHtml(String(s || ""));
}

function _renderUnified(detail, keyword) {
  const linesEl = document.getElementById("diffLines");
  if (!linesEl) return;
  const raw = _getDisplayDiff(detail).unified;
  const lines = _filteredLines(raw, keyword);
  if (!lines.length) {
    linesEl.innerHTML = `<div class="diff-line meta">${lessonDict[getLocale()].diffEmpty}</div>`;
    return;
  }
  linesEl.innerHTML = lines.map((ln) => {
    const s = String(ln || "");
    let cls = "equal";
    if (s.startsWith("+")) cls = "add";
    else if (s.startsWith("-")) cls = "del";
    else if (s === "…") cls = "meta";
    return `<div class="diff-line ${cls}">${_escape(s)}</div>`;
  }).join("");
}

function _renderSplit(detail, keyword) {
  const beforeEl = document.getElementById("diffBefore");
  const afterEl = document.getElementById("diffAfter");
  if (!beforeEl || !afterEl) return;

  const kw = String(keyword || "").trim().toLowerCase();
  const rows = _getDisplayDiff(detail).rows.filter(row => !kw
    || row.before.toLowerCase().includes(kw) || row.after.toLowerCase().includes(kw));
  const renderSide = side => rows.length
    ? rows.map(row => `<div class="diff-line ${row[`${side}Type`]}">${_escape(row[side]) || "&#8203;"}</div>`).join("")
    : `<div class="diff-line meta">${lessonDict[getLocale()].diffEmpty}</div>`;
  beforeEl.innerHTML = renderSide("before");
  afterEl.innerHTML = renderSide("after");
}

function _setDiffMode(mode) {
  const unifiedBtn = document.getElementById("diffUnifiedBtn");
  const splitBtn = document.getElementById("diffSplitBtn");
  const linesEl = document.getElementById("diffLines");
  const splitEl = document.getElementById("diffSplit");
  const useSplit = mode === "split";

  unifiedBtn?.classList.toggle("active", !useSplit);
  splitBtn?.classList.toggle("active", useSplit);
  if (linesEl) linesEl.style.display = useSplit ? "none" : "block";
  if (splitEl) splitEl.style.display = useSplit ? "grid" : "none";
}

function refreshDiffRender() {
  const detail = currentDiffDetail;
  const box = document.getElementById("diffBox");
  const metaEl = document.getElementById("diffMeta");
  const filterEl = document.getElementById("diffFilterInput");
  const unifiedBtn = document.getElementById("diffUnifiedBtn");
  const splitBtn = document.getElementById("diffSplitBtn");
  if (!box || !metaEl) return;

  if (!detail) {
    box.style.display = "none";
    return;
  }

  box.style.display = "block";
  metaEl.textContent = `v${detail.version_from} -> v${detail.version_to} · ${detail.created_at || ""}`;
  const keyword = filterEl?.value || "";
  const mode = splitBtn?.classList.contains("active") ? "split" : "unified";
  _setDiffMode(mode);
  if (mode === "split") _renderSplit(detail, keyword);
  else _renderUnified(detail, keyword);

  if (unifiedBtn && !unifiedBtn.dataset.bound) {
    unifiedBtn.dataset.bound = "1";
    unifiedBtn.addEventListener("click", () => {
      _setDiffMode("unified");
      refreshDiffRender();
    });
  }
  if (splitBtn && !splitBtn.dataset.bound) {
    splitBtn.dataset.bound = "1";
    splitBtn.addEventListener("click", () => {
      _setDiffMode("split");
      refreshDiffRender();
    });
  }
  if (filterEl && !filterEl.dataset.bound) {
    filterEl.dataset.bound = "1";
    filterEl.addEventListener("input", () => refreshDiffRender());
  }
}

function renderDiffView(detail) {
  currentDiffDetail = detail || null;
  currentDisplayDiff = null;
  refreshDiffRender();
}

function renderVersions(versionItems) {
  const box = document.getElementById("versionList");
  if (!box) return;
  const list = Array.isArray(versionItems) ? versionItems : [];
  if (!list.length) {
    box.innerHTML = `<div style="color:#8a8f98;font-size:12px;">${lessonDict[getLocale()].emptyHistory}</div>`;
    return;
  }
  box.innerHTML = list.map((v) => {
    const ts = (v.created_at || "").replace("T", " ");
    return `
      <div class="version-item" data-v="${v.version_to}" data-log-id="${v.id}">
        <div class="version-meta">v${v.version_from} -> v${v.version_to} · ${ts}</div>
        <div style="display:flex;gap:6px;">
          <button class="btn-diff" type="button">${lessonDict[getLocale()].diffView}</button>
          <button class="btn-rollback" type="button">${lessonDict[getLocale()].rollback}</button>
        </div>
      </div>
    `;
  }).join("");

  box.querySelectorAll(".version-item .btn-diff").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      if (!currentLessonId) return;
      const item = btn.closest(".version-item");
      const logId = Number(item?.getAttribute("data-log-id") || 0);
      if (!logId) return;
      try {
        const id = currentLessonId;
        const detail = await apiLessonVersionDetail(id, logId);
        if (id === currentLessonId) renderDiffView(detail);
      } catch {
        renderDiffView(null);
      }
    });
  });

  box.querySelectorAll(".version-item .btn-rollback").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      if (!currentLessonId) return;
      const item = btn.closest(".version-item");
      const v = Number(item?.getAttribute("data-v") || 0);
      if (!v || !confirm(lessonDict[getLocale()].confirmRollback)) return;
      try {
        const id = currentLessonId;
        await apiRollbackLesson(id, v);
        if (id !== currentLessonId) return;
        alert(lessonDict[getLocale()].rollbackOk);
        await refreshHistory({ openId: id });
      } catch {
        alert(lessonDict[getLocale()].rollbackFail);
      }
    });
  });
}

async function loadVersionsForCurrent() {
  renderDiffView(null);
  renderVersions([]);
  const id = currentLessonId;
  if (!id) return;
  try {
    const data = await apiLessonVersions(id);
    if (id === currentLessonId) renderVersions(data.versions || []);
  } catch {
    if (id === currentLessonId) renderVersions([]);
  }
}

function showLoading(total = 1){
  return window.GenerationProgress.start({ kind: "lesson", total });
}

async function downloadPdf(filename, title, text, headerText = "") {
  let doc;
  try {
    doc = await window.createPlannerPDF();
  } catch {
    alert(lessonDict[getLocale()].pdfFontError);
    return;
  }

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginLeft = 85; // ~3cm
  const marginRight = 71; // ~2.5cm
  const marginTop = 86; // ~3cm include header
  const marginBottom = 86; // ~3cm include footer
  const contentWidth = pageWidth - marginLeft - marginRight;

  const sizes = {
    title: 22,
    h1: 16,
    h2: 14,
    h3: 12,
    body: 12,
    header: 9,
    footer: 9
  };

  const lineHeight = (fontSize) => Math.round(fontSize * 1.5);

  const normalizeText = (raw) => (raw || "")
    .replace(/\*\*/g, "")
    .replace(/^#+\s*/gm, "")
    .replace(/^[-*]\s+/gm, "")
    .replace(/\s+$/gm, "")
    .replace(/^---+$/gm, "")
    .trim();

  const cleaned = normalizeText(text);
  const lines = cleaned.split(/\r?\n/);

  const cnToNum = {
    "一": 1, "二": 2, "三": 3, "四": 4, "五": 5,
    "六": 6, "七": 7, "八": 8, "九": 9, "十": 10
  };

  const trimPunctuation = (line) => line.replace(/[。；，：.!?]$/g, "");

  const normalizeHeading = (line) => {
    let textLine = trimPunctuation(line.trim());
    if (!textLine) return { level: 0, text: "" };

    const h1Match = textLine.match(/^([一二三四五六七八九十]+)、\s*(.+)$/);
    if (h1Match) {
      return { level: 1, text: `${h1Match[1]}、 ${h1Match[2]}` };
    }

    const h1Alt = textLine.match(/^第([一二三四五六七八九十]+)课时\s*(.+)?$/);
    if (h1Alt) {
      const rest = h1Alt[2] ? ` ${h1Alt[2]}` : "";
      return { level: 1, text: `第${h1Alt[1]}课时${rest}` };
    }

    if (/教案|教学设计/.test(textLine) && textLine.length <= 20) {
      return { level: 1, text: textLine };
    }

    const parenMatch = textLine.match(/^[（(]([一二三四五六七八九十]+)[)）]\s*(.+)$/);
    if (parenMatch) {
      const num = cnToNum[parenMatch[1]] || "";
      return { level: 3, text: `${num}. ${parenMatch[2]}` };
    }

    const h2Match = textLine.match(/^(\d+)[、.]\s*(.+)$/);
    if (h2Match) {
      return { level: 2, text: `${h2Match[1]}. ${h2Match[2]}` };
    }

    const h3Match = textLine.match(/^(\d+\.\d+)\s+(.+)$/);
    if (h3Match) {
      return { level: 3, text: `${h3Match[1]} ${h3Match[2]}` };
    }

    const alphaMatch = textLine.match(/^([a-zA-Z])\)\s*(.+)$/);
    if (alphaMatch) {
      return { level: 3, text: `${alphaMatch[1].toUpperCase()}. ${alphaMatch[2]}` };
    }

    const colonMatch = textLine.match(/^([^：:]{1,16})[：:]\s*(.+)?$/);
    if (colonMatch) {
      const label = colonMatch[1];
      const rest = colonMatch[2] ? ` ${colonMatch[2]}` : "";
      if (/教学重点|教学难点|重点|难点|易错点|关键问题|教学方法|教学准备|板书设计/.test(label)) {
        return { level: 3, text: `${label}${rest}` };
      }
      return { level: 2, text: `${label}${rest}` };
    }

    const fieldMatch = textLine.match(/^(教学课题|教学目标|教学重点|教学难点|教具|学具准备|学情分析|板书设计|作业设计|课后反思|教学内容)\b/);
    if (fieldMatch) {
      return { level: 2, text: textLine };
    }

    return { level: 0, text: textLine };
  };

  let cursorY = marginTop;

  const addPageBreakIfNeeded = (fontSize) => {
    const lh = lineHeight(fontSize);
    if (cursorY + lh > pageHeight - marginBottom) {
      doc.addPage();
      cursorY = marginTop;
    }
  };

  const writeCentered = (fontSize, fontStyle, textLine) => {
    doc.setFont(doc.getFont().fontName, fontStyle);
    doc.setFontSize(fontSize);
    const width = doc.getTextWidth(textLine);
    const x = Math.max(marginLeft, (pageWidth - width) / 2);
    doc.text(textLine, x, cursorY);
    cursorY += lineHeight(fontSize);
  };

  const writeLeft = (fontSize, fontStyle, textLine, indent = 0) => {
    doc.setFont(doc.getFont().fontName, fontStyle);
    doc.setFontSize(fontSize);
    const lh = lineHeight(fontSize);
    const wrapped = doc.splitTextToSize(textLine, contentWidth - indent);
    wrapped.forEach(part => {
      addPageBreakIfNeeded(fontSize);
      doc.text(part, marginLeft + indent, cursorY);
      cursorY += lh;
    });
  };

  const grade = val("grade");
  const subject = val("subject");
  const topic = val("topic") || title || "";
  const mainTitle = buildLessonMainTitle(grade, subject, topic);
  const teacherName = getCurrentUserName();

  writeCentered(sizes.title, "bold", mainTitle);
  writeCentered(sizes.body, "normal", `${lessonDict[getLocale()].teacherLabel}: ${teacherName}`);
  cursorY += 8;

  const shouldSkipLine = (line) => {
    const cur = (line || "").trim();
    if (!cur) return false;
    if (cur === mainTitle || cur === `《${topic}》教学设计`) return true;
    if (/^(执教者|Teacher)[：:]/i.test(cur)) return true;
    if (/^根据您提供的信息|^这是一份|^以下是|^教学设计好的/.test(cur)) return true;
    return false;
  };

  lines.forEach((rawLine) => {
    if (!rawLine.trim()) {
      cursorY += lineHeight(sizes.body) / 2;
      return;
    }

    if (shouldSkipLine(rawLine)) {
      return;
    }

    const normalized = normalizeHeading(rawLine);
    if (normalized.level === 1) {
      cursorY += 12;
      addPageBreakIfNeeded(sizes.h1);
      writeCentered(sizes.h1, "bold", normalized.text);
      return;
    }

    if (normalized.level === 2) {
      writeLeft(sizes.h2, "bold", normalized.text);
      return;
    }

    if (normalized.level === 3) {
      writeLeft(sizes.h3, "bold", normalized.text);
      return;
    }

    writeLeft(sizes.body, "normal", normalized.text, sizes.body * 2);
  });

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i += 1) {
    doc.setPage(i);
    doc.setFont(doc.getFont().fontName, "normal");
    doc.setFontSize(sizes.header);
    const headerLine = headerText || "";
    const headerWidth = doc.getTextWidth(headerLine);
    doc.text(headerLine, (pageWidth - headerWidth) / 2, 40);

    doc.setFont("times", "normal");
    doc.setFontSize(sizes.footer);
    const pageText = String(i);
    const pageWidthText = doc.getTextWidth(pageText);
    doc.text(pageText, (pageWidth - pageWidthText) / 2, pageHeight - 40);
  }
  doc.save(filename);
}

function downloadWord(filename, text) {
  const escaped = (text || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><pre style="white-space:pre-wrap;font-family:'${PDF_FONT_FAMILY}',sans-serif;">${escaped}</pre></body></html>`;
  const blob = new Blob([html], { type: "application/msword;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function downloadTxt(filename, text) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

let currentLessonId = null;
let lessonGenerationProgress = null;

function bindLessonEvents() {
  document.getElementById("exampleBtn").addEventListener("click", () => {
    const dict = lessonDict[getLocale()];
    const fields = ["topic", "objectives", "keyPoints", "activities"];
    if (fields.some(id => val(id)) && !confirm(dict.replace)) return;
    fields.forEach((id, index) => { document.getElementById(id).value = dict.exampleData[index]; });
    document.getElementById("grade").value = "小学三年级";
    document.getElementById("subject").value = "数学";
    document.getElementById("duration").value = "40";
    document.getElementById("lessonCount").value = "1";
    document.getElementById("includeReview").checked = false;
    document.getElementById("lessonOptions").open = true;
    document.getElementById("topic").focus();
  });
  document.querySelector(".lesson-form").addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter" && !event.isComposing) {
      event.preventDefault();
      document.getElementById("genBtn").click();
    }
  });
  document.getElementById("genBtn").addEventListener("click", async (e) => {
    e.preventDefault();
    if (lessonGenerationProgress?.active) return;

    const input = normalizeLessonInputForLocale({
      grade: val("grade"),
      subject: val("subject"),
      topic: val("topic"),
      duration: val("duration"),
      lesson_count: Number(val("lessonCount") || 1),
      objectives: val("objectives"),
      key_points: val("keyPoints"),
      activities: val("activities"),
      include_review_feedback: checked("includeReview")
    });

    if (!input.topic) {
      alert(lessonDict[getLocale()].required);
      document.getElementById("topic").focus();
      return;
    }

    const previousText = getOutputText();
    try {
      const lessonCount = Math.max(1, Number(input.lesson_count) || 1);
      lessonGenerationProgress = showLoading(lessonCount);
      document.querySelector(".lesson-preview").scrollIntoView({ block: "start" });
      if (lessonCount === 1) {
        const result = await requestLessonGeneration(input);
        if (result.authExpired) return;
        if (result.ok && result.payload) {
          lessonGenerationProgress.completeStep();
          lessonGenerationProgress.finish();
          setOutputFromAny(result.payload.lesson_plan, result.payload.lesson_plan_json || null);
          const reviewNeeded = Boolean(result.payload.need_review || (result.payload.lesson_plan_json && result.payload.lesson_plan_json._meta && result.payload.lesson_plan_json._meta.status === "need_review"));
          const reviewReasons = result.payload.review_reasons || (result.payload.lesson_plan_json && result.payload.lesson_plan_json._meta ? result.payload.lesson_plan_json._meta.review_reasons : []);
          setReviewBadge(reviewNeeded, reviewReasons);
          localStorage.setItem("last_lesson_plan", getOutputText());
          currentLessonId = result.payload.lesson_id || null;
          await refreshHistory();
          await loadVersionsForCurrent();
        } else {
          alert(`${lessonDict[getLocale()].generateFail}: ${result.detail || lessonDict[getLocale()].unknownError}`);
          setOutput(previousText);
        }
        return;
      }

      const stageFocusList = buildProgressiveLessonStages(lessonCount);
      const titlePrefix = getLocale() === "en" ? "Lesson" : "第";
      const titleSuffix = getLocale() === "en" ? "" : "节";
      const sectionDivider = "\n\n========================\n\n";
      const mergedSections = [];
      let hasNeedReview = false;
      const mergedReasons = [];

      for (let i = 0; i < stageFocusList.length; i += 1) {
        const stageFocus = stageFocusList[i];
        const subInput = {
          ...input,
          topic: input.topic,
          lesson_count: 1,
          source_topic: input.topic,
          session_index: i + 1,
          session_total: lessonCount,
          session_focus: stageFocus,
        };
        const result = await requestLessonGeneration(subInput);
        if (result.authExpired) return;
        if (!result.ok || !result.payload) {
          throw new Error(result.detail || lessonDict[getLocale()].unknownError);
        }
        lessonGenerationProgress.completeStep();

        const sectionText = getDisplayTextFromAny(result.payload.lesson_plan, result.payload.lesson_plan_json || null);
        const stageTitle = getLocale() === "en"
          ? `${titlePrefix} ${i + 1}: ${input.topic} (${stageFocus})`
          : `${titlePrefix}${i + 1}${titleSuffix}：${input.topic}（${stageFocus}）`;
        mergedSections.push(`${stageTitle}\n\n${sectionText}`);

        const reviewNeeded = Boolean(result.payload.need_review || (result.payload.lesson_plan_json && result.payload.lesson_plan_json._meta && result.payload.lesson_plan_json._meta.status === "need_review"));
        if (reviewNeeded) hasNeedReview = true;
        const reasons = result.payload.review_reasons || (result.payload.lesson_plan_json && result.payload.lesson_plan_json._meta ? result.payload.lesson_plan_json._meta.review_reasons : []);
        if (Array.isArray(reasons)) reasons.forEach((x) => mergedReasons.push(String(x || "").trim()));
      }

      lessonGenerationProgress.finish();
      setOutput(mergedSections.join(sectionDivider));
      setReviewBadge(hasNeedReview, Array.from(new Set(mergedReasons.filter(Boolean))));
      localStorage.setItem("last_lesson_plan", getOutputText());
      // The combined preview is not a single database record.
      currentLessonId = null;
      await refreshHistory();
      await loadVersionsForCurrent();
    }catch(err){
      alert(`${lessonDict[getLocale()].generateFail}: ${err.message}`);
      setOutput(previousText);
      await refreshHistory();
    } finally {
      lessonGenerationProgress?.stop();
    }
  });

  document.getElementById('refreshHistory')?.addEventListener('click', async (e)=>{
    e.preventDefault();
    await refreshHistory();
  });

  document.getElementById("clearBtn").addEventListener("click", (e) => {
    e.preventDefault();
    ["topic","objectives","keyPoints","activities"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    document.getElementById("lessonOptions").open = false;
    document.getElementById("includeReview").checked = false;
    setOutput("");
    currentLessonId = null;
    loadVersionsForCurrent();
    document.querySelector("#historyList .active")?.classList.remove("active");
    setReviewBadge(false);
    localStorage.removeItem("last_lesson_plan");
  });

  document.getElementById("copyBtn").addEventListener("click", async (e) => {
    e.preventDefault();
    const text = getOutputText();
    if (!text) return;
    await navigator.clipboard.writeText(text);
    alert(lessonDict[getLocale()].copied);
  });

  document.getElementById("saveBtn").addEventListener("click", async (e) => {
    e.preventDefault();
    if (!currentLessonId) {
      alert(lessonDict[getLocale()].selectLesson);
      return;
    }
    const content = getOutputText();
    // The planning form may already describe a new lesson. Preserve saved metadata.
    if (!content.trim()) return;
    try {
      await apiUpdateLesson(currentLessonId, content);
      localStorage.setItem('last_lesson_plan', content);
      alert(lessonDict[getLocale()].saved);
      await refreshHistory();
      await loadVersionsForCurrent();
    } catch {
      alert(lessonDict[getLocale()].saveFail);
    }
  });

  document.getElementById("refreshVersionsBtn")?.addEventListener("click", async (e) => {
    e.preventDefault();
    await loadVersionsForCurrent();
    document.querySelector(".version-box").scrollIntoView({ block: "start" });
  });

  document.getElementById("downloadPdfBtn").addEventListener("click", async (e) => {
    e.preventDefault();
    const text = getOutputText();
    if (!text) return;
    const name = (val("topic") || "lesson-plan").replace(/[\\/:*?"<>|]/g, "_");
    const topic = val("topic") || "";
    await downloadPdf(`${name}.pdf`, topic || lessonDict[getLocale()].defaultPlanTitle, text, topic);
  });

}

function initLesson() {
  applyLessonLang();

  // 历史为空时不回退本地缓存，避免显示过期内容。
  setOutput("");
  setReviewBadge(false);

  // 初始自动拉取最近生成列表，并默认展示最近一条
  refreshHistory({ autoOpenLatest: true });

  window.addEventListener("storage", (e) => {
    if (e.key === "locale") {
      applyLessonLang();
      refreshDiffRender();
    }
  });
}

function openLesson(item, fillForm = false) {
  currentLessonId = Number(item.id) || null;
  setOutputFromAny(item.content || "", null);
  setReviewBadge(Boolean(item.need_review), item.review_reasons || []);
  localStorage.setItem("last_lesson_plan", getOutputText());
  loadVersionsForCurrent();
  if (!fillForm) return;
  const fields = { topic: item.topic || item.title, grade: item.grade, subject: item.subject,
    duration: item.duration, lessonCount: item.lesson_count || 1, objectives: item.objectives,
    keyPoints: item.key_points, activities: item.activities };
  for (const [id, value] of Object.entries(fields)) {
    const field = document.getElementById(id);
    if (field.options) {
      const option = [...field.options].find(o => [o.value, toEnglishGrade(o.value), toEnglishSubject(o.value)].includes(String(value)));
      if (option) field.value = option.value;
    } else field.value = value || "";
  }
  document.getElementById("includeReview").checked = Boolean(item.include_review_feedback);
  document.getElementById("lessonOptions").open = Boolean(item.objectives || item.key_points || item.activities);
  document.querySelector(".lesson-preview").scrollIntoView({ block: "start" });
}

function renderHistory(list){
  const box = document.getElementById('historyList');
  if(!box) return;
  if(!list || list.length===0){ box.innerHTML=`<div style="color:#8a8f98;font-size:12px;">${lessonDict[getLocale()].emptyHistory}</div>`; return }
  box.innerHTML = list.map(item=>{
    const topic = item.topic || item.title || '-';
    const sessionIndex = Number(item.session_index || 0);
    const sessionTotal = Number(item.session_total || 0);
    const lessonCount = sessionTotal > 1
      ? `${sessionIndex > 0 ? sessionIndex : 1}/${sessionTotal}`
      : (item.lesson_count ? `${item.lesson_count}${lessonDict[getLocale()].lessonUnit}` : '');
    const meta = [displayGradeForLocale(item.grade), displaySubjectForLocale(item.subject), item.duration?`${item.duration}${lessonDict[getLocale()].minuteUnit}`:'', lessonCount, item.generation_model].filter(Boolean).join(' · ');
    const reviewTag = item.need_review ? `<div class="hitem-review"><span class="review-badge">${lessonDict[getLocale()].reviewNeeded}</span></div>` : "";
    const reviewCorner = item.include_review_feedback ? `<span class="hitem-corner-review">${lessonDict[getLocale()].reviewLessonTag}</span>` : "";
    const active = currentLessonId === Number(item.id) ? 'active' : '';
    return `
      <button type="button" class="hitem ${active}" data-id="${Number(item.id)}">
        ${reviewCorner}
        <div class="hitem-top">
          <div class="hitem-title">${_escape(topic)}</div>
          <div class="hitem-meta">${_escape((item.created_at||'').slice(0,16).replace('T',' '))}</div>
        </div>
        <div class="hitem-sub">${_escape(meta)}</div>
        ${reviewTag}
      </button>
    `;
  }).join('');
  box.querySelectorAll('.hitem').forEach((el, index)=>{
    el.addEventListener('click', ()=>{
      openLesson(list[index], true);
      renderHistory(list);
    });
  });
}

async function apiHistory(){
  try{
    const token = getToken();
    if(!token) return [];
    const res = await fetch(`${API_BASE}/api/lesson/history`, { headers: { 'Authorization': `Bearer ${token}` } });
    const data = await res.json().catch(()=>({}));
    if (isAuthInvalidResponse(res, data)) {
      handleAuthExpired();
      return [];
    }
    if(!res.ok || data.code!==0) return [];
    return data.data;
  }catch{ return [] }
}

async function refreshHistory(options = {}){
  const autoOpenLatest = Boolean(options.autoOpenLatest);
  const list = await apiHistory();
  if ((autoOpenLatest || options.openId) && !lessonGenerationProgress?.active) {
    const selected = options.openId ? list.find(item => Number(item.id) === options.openId) : list[0];
    if (selected) {
      openLesson(selected);
    } else {
      currentLessonId = null;
      setOutput("");
      setReviewBadge(false);
      localStorage.removeItem('last_lesson_plan');
      renderVersions([]);
    }
  }
  renderHistory(list);
}

document.addEventListener("DOMContentLoaded", () => {
  initLesson();
  bindLessonEvents();
  const out = document.getElementById("output");
  if (out) {
    out.addEventListener("input", () => {
      out.dataset.rawText = out.innerText || "";
      localStorage.setItem("last_lesson_plan", getOutputText());
    });
  }
});
