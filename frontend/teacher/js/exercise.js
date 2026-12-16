const exerciseDict = {
  zh: {
    title:"习题设计", sub:"选择题型与难度，生成可直接发给学生的练习题。",
    config:"配置", grade:"年级", subject:"学科", topic:"知识点/主题",
    lessonFile:"导入教案文件（可选）", lessonFileHint:"可上传教案文件，系统会提取其中重难点用于习题生成。",
    types:"题型", tSingle:"单选", tFill:"填空", tShort:"简答",
    lessonRef:"选择已生成教案", lessonRefHint:"可选择教案生成里已生成的教案，按其中重难点参考出题。", lessonRefEmpty:"不选择教案", lessonRefRefresh:"刷新教案列表", lessonRefLoading:"教案加载中...",
    difficulty:"难度", easy:"简单", medium:"中等", hard:"较难",
    count:"题量", includeAnswer:"包含答案解析", yes:"是", no:"否",
    generate:"生成习题", clear:"清空", hint:"填写信息后点击“生成习题”，由当前 AI 模型生成题目并保存到历史记录。",
    preview:"预览", copy:"复制", save:"保存", downloadPdf:"下载 PDF", downloadWord:"下载 Word",
    emptyTitle:"还没有内容", emptySub:"填写左侧信息并点击“生成习题”。",
    required:"请至少填写知识点/主题", copied:"已复制到剪贴板",
    history:"最近生成", refresh:"刷新", loading:"生成中...", loadFail:"加载失败", saved:"已保存", saveFail:"保存失败",
    genFail:"生成失败：请检查后端是否启动、路由是否注册，或登录状态是否有效",
    emptyHistory:"(空)",
    withAnalysis:"含解析",
    noAnalysis:"无解析",
    questionCount:"题量",
    answerLabel:"答案",
    analysisLabel:"解析",
    scoreLabel:"分值",
    pdfFontError:"PDF 导出组件加载失败，请刷新后重试。",
    defaultExerciseTitle:"习题",
    variants:"生成同构变式",
    variantFail:"变式生成失败"
  },
  en: {
    title:"Exercise Builder", sub:"Choose types & difficulty and generate ready-to-use exercises.",
    config:"Config", grade:"Grade", subject:"Subject", topic:"Topic/Skill",
    lessonFile:"Lesson file (optional)", lessonFileHint:"Upload a lesson file to extract key/difficult points for question generation.",
    types:"Types", tSingle:"Single choice", tFill:"Fill in", tShort:"Short answer",
    lessonRef:"Choose generated lesson", lessonRefHint:"Select a generated lesson and use its key/difficult points as reference.", lessonRefEmpty:"No lesson selected", lessonRefRefresh:"Refresh lessons", lessonRefLoading:"Loading lessons...",
    difficulty:"Difficulty", easy:"Easy", medium:"Medium", hard:"Hard",
    count:"Count", includeAnswer:"Include answers", yes:"Yes", no:"No",
    generate:"Generate", clear:"Clear", hint:"Fill in the details and click Generate. The current AI model creates exercises and saves them to history.",
    preview:"Preview", copy:"Copy", save:"Save", downloadPdf:"Download PDF", downloadWord:"Download Word",
    emptyTitle:"No content yet", emptySub:"Fill the form and click “Generate”.",
    required:"Please fill in the topic/skill", copied:"Copied",
    history:"Recent", refresh:"Refresh", loading:"Generating...", loadFail:"Load failed", saved:"Saved", saveFail:"Save failed",
    genFail:"Failed: check backend, route registration, or login session",
    emptyHistory:"(empty)",
    withAnalysis:"With explanations",
    noAnalysis:"No explanations",
    questionCount:"Questions",
    answerLabel:"Answer",
    analysisLabel:"Explanation",
    scoreLabel:"Score",
    pdfFontError:"Could not load PDF tools. Please refresh and try again.",
    defaultExerciseTitle:"Exercise",
    variants:"Generate Variants",
    variantFail:"Variant generation failed"
  }
};

const PDF_FONT_FAMILY = "SanJiZiHaiSongGBK";

const API_BASE = "";
const LESSON_TEXT_MAX_CHARS = 12000;
const lessonHistoryMap = new Map();

function getToken(){
  return localStorage.getItem('auth_token') || '';
}

async function apiLessonHistory(){
  const token = ensureAuthOrRedirect();
  if (!token) throw new Error("missing token");

  const res = await fetch(`${API_BASE}/api/lesson/history`, {
    headers: {
      "Authorization": `Bearer ${token}`
    }
  });
  const data = await res.json().catch(()=> ({}));
  if(!res.ok || data.code !== 0) {
    const msg = data.message || `HTTP ${res.status} lesson history failed`;
    if (res.status === 401 || redirectToLoginOnAuthError(msg)) throw new Error(msg);
    throw new Error(msg);
  }
  return data.data;
}

function parseJwtPayload(token){
  if (!token || token.split('.').length < 2) return null;
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(atob(base64).split('').map((c) => {
      const code = c.charCodeAt(0).toString(16).padStart(2, '0');
      return `%${code}`;
    }).join(''));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function isTokenExpired(token){
  const payload = parseJwtPayload(token);
  if (!payload || !payload.exp) return true;
  const nowSec = Math.floor(Date.now() / 1000);
  return Number(payload.exp) <= nowSec;
}

function ensureAuthOrRedirect(){
  const token = getToken();
  if (!token || isTokenExpired(token)) {
    redirectToLoginOnAuthError("invalid or expired token");
    return "";
  }
  return token;
}

function redirectToLoginOnAuthError(message){
  const msg = String(message || "").toLowerCase();
  const hit = msg.includes("invalid or expired token") || msg.includes("missing token") || msg.includes("401");
  if (!hit) return false;
  localStorage.removeItem("auth_token");
  localStorage.removeItem("login_user");
  alert(getLocale() === "zh" ? "登录已过期，请重新登录" : "Session expired, please sign in again");
  window.location.href = "../login.html";
  return true;
}

function getLocale(){ return localStorage.getItem("locale") || "zh"; }
function t(k){ return exerciseDict[getLocale()][k] || k; }

function toEnglishGrade(raw) {
  const map = {
    "小学一年级": "Year 1",
    "小学二年级": "Year 2",
    "小学三年级": "Year 3",
    "小学四年级": "Year 4",
    "小学五年级": "Year 5",
    "小学六年级": "Year 6",
    "初一": "Year 7",
    "初二": "Year 8",
    "初三": "Year 9"
  };
  return map[raw] || raw;
}

function toEnglishSubject(raw) {
  const map = {
    "数学": "Math",
    "语文": "Chinese",
    "英语": "English"
  };
  return map[raw] || raw;
}

function normalizeExercisePayloadForLocale(payload) {
  if (getLocale() !== "en") return payload;
  return {
    ...payload,
    grade: toEnglishGrade(payload.grade),
    subject: toEnglishSubject(payload.subject)
  };
}

function normalizeOptionText(text) {
  const s = String(text || "").trim();
  return s.replace(/^[A-Da-d][\.)\u3001]\s+/, "");
}

function displayGradeForLocale(raw) {
  return getLocale() === "en" ? toEnglishGrade(raw || "") : (raw || "");
}

function displaySubjectForLocale(raw) {
  return getLocale() === "en" ? toEnglishSubject(raw || "") : (raw || "");
}

function displayDifficultyForLocale(raw) {
  if (getLocale() !== "en") return raw || "";
  const map = { easy: "Easy", medium: "Medium", hard: "Hard", 简单: "Easy", 中等: "Medium", 较难: "Hard" };
  return map[raw] || raw || "";
}

function displayTypesForLocale(types) {
  const arr = Array.isArray(types) ? types : (types ? String(types).split(/[\/,]/) : []);
  const clean = arr.map(x => String(x || "").trim()).filter(Boolean);
  if (getLocale() !== "en") return clean.join(",");
  const map = { single: "single", fill: "fill", short: "short", 单选: "single", 填空: "fill", 简答: "short" };
  return clean.map(x => map[x] || x).join(",");
}

function applyExerciseLang(){
  document.querySelectorAll("[data-i18n-page]").forEach(el=>{
    const key = el.getAttribute("data-i18n-page");
    if (exerciseDict[getLocale()][key]) el.textContent = exerciseDict[getLocale()][key];
  });

  const locale = getLocale();
  const gradeSel = document.getElementById("grade");
  if (gradeSel) {
    const zh = ["小学一年级", "小学二年级", "小学三年级", "小学四年级", "小学五年级", "小学六年级", "初一", "初二", "初三"];
    const en = ["Year 1", "Year 2", "Year 3", "Year 4", "Year 5", "Year 6", "Year 7", "Year 8", "Year 9"];
    Array.from(gradeSel.options).forEach((opt, idx) => {
      if (idx < zh.length) opt.textContent = locale === "en" ? en[idx] : zh[idx];
    });
  }

  const subjectSel = document.getElementById("subject");
  if (subjectSel) {
    const enMap = { "数学": "Math", "语文": "Chinese", "英语": "English" };
    const zhMap = { "数学": "数学", "语文": "语文", "英语": "英语" };
    Array.from(subjectSel.options).forEach((opt) => {
      opt.textContent = locale === "en" ? (enMap[opt.value] || opt.value) : (zhMap[opt.value] || opt.value);
    });
  }

  const topicInput = document.getElementById("topic");
  if (topicInput) {
    topicInput.placeholder = locale === "en" ? "e.g. addition within 10 / fraction comparison" : "例如：10以内加法 / 分数比较";
  }
}

function getUserId(){
  try{
    const u = JSON.parse(localStorage.getItem("login_user") || "{}");
    return u.id || u.user_id || "";
  }catch{ return ""; }
}

function val(id){
  const el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

function checkedTypes(){
  return Array.from(document.querySelectorAll(".chip input[type='checkbox']:checked"))
    .map(x=>x.value);
}

function setOutput(text){
  const out = document.getElementById("output");
  const empty = document.getElementById("emptyState");
  out.textContent = text || "";
  empty.style.display = text ? "none" : "flex";
}

function getOutputText(){
  const out = document.getElementById("output");
  return out ? (out.textContent || "") : "";
}

function tryParseJson(raw){
  if (!raw) return null;
  const cleaned = raw.trim();
  if (!cleaned) return null;
  let text = cleaned;
  if (text.startsWith("```")) {
    text = text.replace("```json", "").replace("```", "").trim();
  }
  try { return JSON.parse(text); } catch {}
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    try { return JSON.parse(text.slice(start, end + 1)); } catch {}
  }
  return null;
}

function formatExerciseContent(raw, meta){
  const data = tryParseJson(raw);
  if (!data) return raw || "";
  const lines = [];
  const title = data.title || (meta && meta.topic) || "";
  if (title) lines.push(title);
  const info = [data.grade || meta?.grade, data.subject || meta?.subject, data.topic || meta?.topic]
    .filter(Boolean).join(" · ");
  if (info) lines.push(info);
  if (lines.length) lines.push("");

  const includeAnswer = (meta && meta.includeAnswer) || "yes";
  (data.questions || []).forEach((q, idx) => {
    const no = idx + 1;
    lines.push(`${no}. ${q.stem || ""}`.trim());
    if (Array.isArray(q.options) && q.options.length) {
      q.options.forEach((opt, optIdx) => {
        const letter = String.fromCharCode(65 + optIdx);
        lines.push(`   ${letter}. ${normalizeOptionText(opt)}`);
      });
    }
    if (includeAnswer === "yes") {
      if (q.answer !== undefined) {
        const ans = Array.isArray(q.answer) ? q.answer.join(", ") : String(q.answer);
        lines.push(`   ${t("answerLabel")}: ${ans}`);
      }
      if (q.analysis) lines.push(`   ${t("analysisLabel")}: ${q.analysis}`);
    }
    if (q.score) lines.push(`   ${t("scoreLabel")}: ${q.score}`);
    lines.push("");
  });
  return lines.join("\n").trim();
}

function downloadTxt(filename, text){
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

async function downloadPdf(filename, title, text) {
  let doc;
  try {
    doc = await window.createPlannerPDF();
  } catch {
    alert(t("pdfFontError"));
    return;
  }

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 40;
  const marginTop = 48;
  const lineHeight = 16;

  if (title) {
    doc.setFont(doc.getFont().fontName, "bold");
    doc.setFontSize(16);
    doc.text(title, marginX, marginTop);
  }

  doc.setFont(doc.getFont().fontName, "normal");
  doc.setFontSize(11);
  const textLines = doc.splitTextToSize(text || "", pageWidth - marginX * 2);
  let cursorY = marginTop + (title ? 24 : 0);
  textLines.forEach(line => {
    if (cursorY + lineHeight > pageHeight - marginTop) {
      doc.addPage();
      cursorY = marginTop;
    }
    doc.text(line, marginX, cursorY);
    cursorY += lineHeight;
  });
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

async function apiGenerate(payload, lessonFile){
  const token = ensureAuthOrRedirect();
  if (!token) throw new Error("missing token");

  const useMultipart = lessonFile instanceof File;
  const headers = {
    "Authorization": `Bearer ${token}`
  };
  let body;
  if (useMultipart) {
    const form = new FormData();
    Object.entries(payload || {}).forEach(([k, v]) => {
      if (Array.isArray(v) || (v && typeof v === "object")) {
        form.append(k, JSON.stringify(v));
      } else {
        form.append(k, v == null ? "" : String(v));
      }
    });
    form.append("lesson_file", lessonFile);
    body = form;
  } else {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(payload);
  }

  const res = await fetch(`${API_BASE}/api/exercise/generate`,{
    method:"POST",
    headers,
    body
  });
  const data = await res.json().catch(()=> ({}));
  if(!res.ok || data.code !== 0) {
    const msg = data.message || `HTTP ${res.status} generate failed`;
    if (res.status === 401 || redirectToLoginOnAuthError(msg)) throw new Error(msg);
    throw new Error(msg);
  }
  return data.data; // {set_id, content, exercise_id}
}

async function apiVariants(motherQuestion, count = 3){
  const token = ensureAuthOrRedirect();
  if (!token) throw new Error("missing token");
  const res = await fetch(`${API_BASE}/api/exercise/variants`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({ mother_question: motherQuestion, count: Number(count) || 3 })
  });
  const data = await res.json().catch(()=>({}));
  if(!res.ok || data.code !== 0) {
    const msg = data.message || `HTTP ${res.status} variants failed`;
    if (res.status === 401 || redirectToLoginOnAuthError(msg)) throw new Error(msg);
    throw new Error(msg);
  }
  return data.data;
}

async function apiUpdateExercise(exerciseId, content, meta){
  const token = ensureAuthOrRedirect();
  if (!token) throw new Error("missing token");
  const res = await fetch(`${API_BASE}/api/exercise/${exerciseId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({
      content,
      title: meta.topic || t("defaultExerciseTitle"),
      meta
    })
  });
  const data = await res.json().catch(()=> ({}));
  if (!res.ok || data.code !== 0) {
    const msg = data.message || `HTTP ${res.status} save failed`;
    if (res.status === 401 || redirectToLoginOnAuthError(msg)) throw new Error(msg);
    throw new Error(msg);
  }
  return data.data;
}

async function apiHistory(){
  const token = ensureAuthOrRedirect();
  if (!token) throw new Error("missing token");

  const res = await fetch(`${API_BASE}/api/exercise/history`,{
    headers:{
      "Authorization": `Bearer ${token}`
    }
  });
  const data = await res.json().catch(()=> ({}));
  if(!res.ok || data.code !== 0) {
    const msg = data.message || `HTTP ${res.status} history failed`;
    if (res.status === 401 || redirectToLoginOnAuthError(msg)) throw new Error(msg);
    throw new Error(msg);
  }
  return data.data; // list
}

function exerciseText(value) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function renderHistory(list){
  const box = document.getElementById("historyList");
  if(!box) return;
  if(!list || list.length===0){
    box.innerHTML = `<div style="color:#8a8f98;font-size:12px;">${t("emptyHistory")}</div>`;
    return;
  }
  box.innerHTML = list.map(item=>{
    // 兼容老数据
    const types = displayTypesForLocale(item.types);
    const difficulty = displayDifficultyForLocale(item.difficulty || '');
    const count = item.count || '';
    const includeAnswer = item.includeAnswer ? (item.includeAnswer==='yes'?t('withAnalysis'):t('noAnalysis')) : '';
    const grade = displayGradeForLocale(item.grade || '');
    const subject = displaySubjectForLocale(item.subject || '');
    const topic = item.topic || item.title || '-';
    const sub = [grade, subject, types, difficulty, count?`${t('questionCount')} ${count}`:'', includeAnswer].filter(Boolean).join(' · ');
    const active = currentExerciseId === Number(item.id) ? "active" : "";
    return `
    <button class="hitem ${active}" type="button" data-id="${Number(item.id)}">
      <div class="hitem-top">
        <div class="hitem-title">${exerciseText(topic)}</div>
        <div class="hitem-meta">${exerciseText((item.created_at||"").slice(0,16).replace("T"," "))}</div>
      </div>
      <div class="hitem-sub">${exerciseText(sub)}</div>
    </button>
    `;
  }).join("");

  // 点击加载详情，预览区显示内容
  box.querySelectorAll(".hitem").forEach((el, index)=>{
    el.addEventListener("click", ()=>{
      const item = list[index];
      const content = item.content || item.description || "";
      currentExerciseId = Number(item.id) || null;
      currentExerciseMeta = item;
      document.querySelector(".preview").scrollIntoView({ block: "start" });
      lastStructuredExercise = tryParseJson(content);
      setOutput(formatExerciseContent(content, item));
      localStorage.setItem("last_exercise", getOutputText());
      renderHistory(list);
    });
  });
}

function payloadFromForm(){
  const payload = {
    lang: getLocale(),
    grade: val("grade"),
    subject: val("subject"),
    topic: val("topic"),
    difficulty: val("difficulty"),
    count: Number(val("count") || 10),
    types: checkedTypes(),
    includeAnswer: val("includeAnswer")
  };
  const selectedLessonText = getSelectedLessonText();
  if (selectedLessonText) {
    payload.lesson_text = selectedLessonText;
  }
  return normalizeExercisePayloadForLocale(payload);
}

let currentExerciseId = null;
let currentExerciseMeta = null;
let lastStructuredExercise = null;

function renderLessonSelect(list){
  const sel = document.getElementById("lessonSelect");
  if (!sel) return;

  const current = sel.value || "";
  lessonHistoryMap.clear();
  const options = [`<option value="">${t("lessonRefEmpty")}</option>`];
  const rows = Array.isArray(list) ? list : [];
  rows.forEach((item) => {
    const id = String(item.id || "");
    if (!id) return;
    lessonHistoryMap.set(id, item);
    const when = String(item.created_at || "").slice(0, 16).replace("T", " ");
    const topic = item.topic || item.title || "-";
    const rawLabel = `${topic}${when ? ` (${when})` : ""}`;
    const label = rawLabel.length > 42 ? `${rawLabel.slice(0, 39)}...` : rawLabel;
    options.push(`<option value="${Number(id)}">${exerciseText(label)}</option>`);
  });
  sel.innerHTML = options.join("");

  if (current && lessonHistoryMap.has(current)) {
    sel.value = current;
  } else {
    sel.value = "";
  }
}

function getSelectedLessonText(){
  const sel = document.getElementById("lessonSelect");
  if (!sel || !sel.value) return "";
  const row = lessonHistoryMap.get(String(sel.value));
  const content = (row && row.content) ? String(row.content) : "";
  return content.slice(0, LESSON_TEXT_MAX_CHARS);
}

async function refreshLessonSelect(){
  const sel = document.getElementById("lessonSelect");
  if (sel) {
    sel.innerHTML = `<option value="">${t("lessonRefLoading")}</option>`;
  }
  try {
    const list = await apiLessonHistory();
    renderLessonSelect(list);
  } catch {
    renderLessonSelect([]);
  }
}

let exerciseGenerationProgress = null;

function bindEvents(){
  document.getElementById("genBtn").addEventListener("click", async (e)=>{
    e.preventDefault();
    if (exerciseGenerationProgress?.active) return;
    const p = payloadFromForm();
    const lessonFile = document.getElementById("lessonFile")?.files?.[0] || null;
    if(!p.topic){
      alert(t("required"));
      document.getElementById("topic").focus();
      return;
    }
    const previous = getOutputText();
    try{
      exerciseGenerationProgress = window.GenerationProgress.start({ kind: "exercise", weight: Number(p.count || 10) / 10 });
      document.querySelector(".preview").scrollIntoView({ block: "start" });
      const r = await apiGenerate(p, lessonFile);
      exerciseGenerationProgress.completeStep();
      lastStructuredExercise = tryParseJson(r.content);
      const formatted = formatExerciseContent(r.content, p);
      exerciseGenerationProgress.finish();
      setOutput(formatted);
      localStorage.setItem("last_exercise", formatted);
      currentExerciseId = r.exercise_id || null;
      currentExerciseMeta = p;
      await refreshHistory();
    }catch(err){
      console.error(err);
      const msg = (err && err.message) ? err.message : t("genFail");
      alert(msg || t("genFail"));
      setOutput(previous);
    } finally {
      exerciseGenerationProgress?.stop();
    }
  });

  document.getElementById("refreshLessons")?.addEventListener("click", async (e) => {
    e.preventDefault();
    await refreshLessonSelect();
  });

  document.getElementById("lessonSelect")?.addEventListener("change", () => {
    const sel = document.getElementById("lessonSelect");
    if (!sel || !sel.value) return;
    const row = lessonHistoryMap.get(String(sel.value));
    const topicInput = document.getElementById("topic");
    if (topicInput && row) {
      topicInput.value = (row.topic || row.title || "").trim();
    }
  });

  document.getElementById("clearBtn").addEventListener("click",(e)=>{
    e.preventDefault();
    document.getElementById("topic").value = "";
    const lessonFileInput = document.getElementById("lessonFile");
    if (lessonFileInput) lessonFileInput.value = "";
    const lessonSelect = document.getElementById("lessonSelect");
    if (lessonSelect) lessonSelect.value = "";
    setOutput("");
    lastStructuredExercise = null;
    currentExerciseId = null;
    currentExerciseMeta = null;
    document.querySelector("#historyList .active")?.classList.remove("active");
    localStorage.removeItem("last_exercise");
  });

  document.getElementById("copyBtn").addEventListener("click", async (e)=>{
    e.preventDefault();
    const text = getOutputText();
    if(!text) return;
    await navigator.clipboard.writeText(text);
    alert(t("copied"));
  });

  document.getElementById("saveBtn").addEventListener("click", async (e)=>{
    e.preventDefault();
    if (!currentExerciseId) return;
    const text = getOutputText();
    if (!text.trim()) return;
    // Keep the preview's own generation settings when the form changes.
    const { id, title, content, description, content_json, created_at, created_by, lesson_text, ...meta } = currentExerciseMeta || {};
    try{
      await apiUpdateExercise(currentExerciseId, text, meta);
      localStorage.setItem("last_exercise", text);
      alert(t("saved"));
      await refreshHistory();
    }catch(err){
      console.error(err);
      alert(t("saveFail"));
    }
  });

  document.getElementById("downloadPdfBtn").addEventListener("click", async (e)=>{
    e.preventDefault();
    const text = getOutputText();
    if(!text) return;
    const name = (val("topic") || "exercises").replace(/[\\/:*?"<>|]/g, "_");
    await downloadPdf(`${name}.pdf`, val("topic") || t("defaultExerciseTitle"), text);
  });

  document.getElementById("downloadWordBtn").addEventListener("click", (e)=>{
    e.preventDefault();
    const text = getOutputText();
    if(!text) return;
    const name = (val("topic") || "exercises").replace(/[\\/:*?"<>|]/g, "_");
    downloadWord(`${name}.doc`, text);
  });

  document.getElementById("refreshHistory").addEventListener("click", async (e)=>{
    e.preventDefault();
    await refreshHistory();
  });

  document.getElementById("variantBtn")?.addEventListener("click", async (e) => {
    e.preventDefault();
    const structured = lastStructuredExercise;
    const first = structured?.questions?.[0];
    if (!first) {
      alert(t("variantFail"));
      return;
    }
    const mother = {
      stem: first.stem || "",
      answer: Array.isArray(first.answer) ? first.answer.join(",") : String(first.answer || "")
    };
    try {
      const data = await apiVariants(mother, 3);
      const lines = (getOutputText() || "").split("\n");
      lines.push("");
      lines.push(getLocale() === "en" ? "Isomorphic Variants:" : "同构变式：");
      (data.variants || []).forEach((v, idx) => {
        lines.push(`${idx + 1}. ${v.stem || ""}`);
        if (v.answer) lines.push(`   ${t("answerLabel")}: ${v.answer}`);
      });
      setOutput(lines.join("\n").trim());
    } catch {
      alert(t("variantFail"));
    }
  });
}

async function refreshHistory(options = {}){
  const autoOpenLatest = Boolean(options.autoOpenLatest);
  try{
    const list = await apiHistory();
    if (autoOpenLatest && !exerciseGenerationProgress?.active) {
      if (Array.isArray(list) && list.length > 0) {
        const latest = list[0];
        currentExerciseId = Number(latest.id) || null;
        lastStructuredExercise = tryParseJson(latest.content || latest.description || "");
        setOutput(formatExerciseContent(latest.content || latest.description || "", latest));
        localStorage.setItem("last_exercise", getOutputText());
      } else {
        currentExerciseId = null;
        lastStructuredExercise = null;
        setOutput("");
        localStorage.removeItem("last_exercise");
      }
    }
    currentExerciseMeta = list.find(item => Number(item.id) === currentExerciseId) || currentExerciseMeta;
    renderHistory(list);
  }catch(err){
    console.error(err);
    if (autoOpenLatest && !exerciseGenerationProgress?.active) {
      currentExerciseId = null;
      setOutput("");
      localStorage.removeItem("last_exercise");
    }
    renderHistory([]);
  }
}

document.addEventListener("DOMContentLoaded", async ()=>{
  if (!ensureAuthOrRedirect()) return;
  applyExerciseLang();

  // 历史为空时不回退本地缓存，避免显示过期内容。
  setOutput("");

  bindEvents();
  await Promise.all([refreshLessonSelect(), refreshHistory({ autoOpenLatest: true })]);

  const out = document.getElementById("output");
  if (out) {
    out.addEventListener("input", () => {
      localStorage.setItem("last_exercise", getOutputText());
    });
  }
});
