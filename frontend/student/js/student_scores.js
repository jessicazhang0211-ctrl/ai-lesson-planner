const scoresDict = {
  zh: {
    pageTitle: "成绩与学情 · 学生端",
    heroTitle: "成绩与学情",
    heroSub: "查看近期成绩与个人学习分析。",
    kpiSubmissionLabel: "提交率",
    kpiSubmissionSub: "已提交 / 总作业",
    kpiAvgAllLabel: "所有作业平均分",
    kpiAvgAllSub: "累计平均",
    kpiAvgWeekLabel: "本周平均分",
    kpiAvgWeekSub: "最近 7 天",
    kpiLatestLabel: "最新成绩",
    kpiLatestSub: "最近一次评分",
    trendTitle: "成绩趋势",
    trendSub: "最近 10 次作业",
    recentScoreTitle: "最近成绩",
    recentScoreSub: "近期练习与考试表现",
    analysisTitle: "个人学情分析",
    analysisSub: "学习趋势与薄弱点提醒",
    weakSpotLabel: "薄弱知识点",
    studyStateLabel: "学习状态",
    studyTipLabel: "建议",
    empty: "暂无成绩记录", pending: "待批改", notSubmitted: "未提交",
    loading: "加载中...",
    exercise: "练习",
    homework: "作业"
  },
  en: {
    pageTitle: "Scores & Insights · Student",
    heroTitle: "Scores & Insights",
    heroSub: "View recent scores and your personal learning analysis.",
    kpiSubmissionLabel: "Submission Rate",
    kpiSubmissionSub: "Submitted / Total assignments",
    kpiAvgAllLabel: "Overall",
    kpiAvgAllSub: "Cumulative average",
    kpiAvgWeekLabel: "7-day average",
    kpiAvgWeekSub: "Last 7 days",
    kpiLatestLabel: "Latest Score",
    kpiLatestSub: "Latest graded work",
    trendTitle: "Score Trend",
    trendSub: "Last 10 assignments",
    recentScoreTitle: "Recent Scores",
    recentScoreSub: "Recent performance in exercises and exams",
    analysisTitle: "Learning Insights",
    analysisSub: "Learning trend and weak-point reminders",
    weakSpotLabel: "Weak Knowledge Point",
    studyStateLabel: "Study Status",
    studyTipLabel: "Suggestion",
    empty: "No scores yet", pending: "Pending review", notSubmitted: "Not submitted",
    loading: "Loading...",
    exercise: "Exercise",
    homework: "Assignment"
  }
};
const i18n = window.I18N || null;
if (i18n) i18n.registerDict("studentScores", scoresDict);

function getLocale() {
  return i18n ? i18n.getLocale() : (localStorage.getItem("locale") || "zh");
}

function t(key) {
  if (i18n) return i18n.t("studentScores", key, key);
  const locale = getLocale();
  return (scoresDict[locale] && scoresDict[locale][key]) || scoresDict.zh[key] || key;
}

function translateInsightValue(value, key) {
  const raw = String(value || "").trim();
  if (!raw || getLocale() !== "en") return raw;

  const commonMap = {
    "--": "--",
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
  if (i18n) i18n.applyDataI18n("studentScores", document);
  document.title = t("pageTitle");
}

async function renderScores() {
  const scoreBox = document.getElementById("scoreList");
  if (scoreBox) {
    try {
      const scores = await apiGet("/api/student/scores");
      if (!scores.length) {
        studentMessage(scoreBox, t("empty"));
      } else {
        scoreBox.innerHTML = scores.map(item => {
          const value = item.score ?? (item.status === "completed" ? t("pending") : t("notSubmitted"));
          const maxScore = item.max_score != null ? item.max_score : null;
          const display = item.score != null && maxScore != null ? `${value}/${maxScore}` : `${value}`;
          const meta = item.completed_at || item.published_at || "";
          return `
            <div class="score-item">
              <div>
                <div class="score-title">${studentEscape(item.title || t("exercise"))}</div>
                <div class="score-sub">${studentEscape(meta)}</div>
              </div>
              <div class="score-value">${studentEscape(display)}</div>
            </div>
          `;
        }).join("");
      }
    } catch {
      studentMessage(scoreBox, shellText("loadError"), renderScores);
    }
  }

  try {
    const trendBox = document.getElementById("scoreTrend");
    if (trendBox) trendBox.innerHTML = `<div class="loading">${t("loading")}</div>`;
    const locale = getLocale();
    const overview = await apiGet(`/api/student/overview?lang=${encodeURIComponent(locale)}`);
    const kpiSubmission = document.getElementById("kpiSubmission");
    const kpiAvgAll = document.getElementById("kpiAvgAll");
    const kpiAvgWeek = document.getElementById("kpiAvgWeek");
    const kpiLatest = document.getElementById("kpiLatest");
    if (kpiSubmission) kpiSubmission.textContent = `${overview.submission_rate ?? 0}%`;
    if (kpiAvgAll) kpiAvgAll.textContent = overview.avg_score_all != null ? String(overview.avg_score_all) : "--";
    if (kpiAvgWeek) kpiAvgWeek.textContent = overview.avg_score_week != null ? String(overview.avg_score_week) : "--";
    if (kpiLatest) {
      const latest = overview.latest_score != null ? String(overview.latest_score) : "--";
      const latestTotal = overview.latest_total_score != null ? String(overview.latest_total_score) : null;
      kpiLatest.textContent = latestTotal ? `${latest}/${latestTotal}` : latest;
    }

    renderTrendChart(overview.trend || []);

    const weakSpot = document.getElementById("weakSpot");
    const studyState = document.getElementById("studyState");
    const studyTip = document.getElementById("studyTip");
    if (weakSpot) weakSpot.textContent = translateInsightValue(overview.analysis?.weak_spot || "--", "weak_spot") || "--";
    if (studyState) studyState.textContent = translateInsightValue(overview.analysis?.study_state || "--", "study_state") || "--";
    if (studyTip) studyTip.textContent = translateInsightValue(overview.analysis?.study_tip || "--", "study_tip") || "--";
  } catch {
    studentMessage(document.getElementById("scoreTrend"), shellText("loadError"), renderScores);
    const weakSpot = document.getElementById("weakSpot");
    const studyState = document.getElementById("studyState");
    const studyTip = document.getElementById("studyTip");
    if (weakSpot) weakSpot.textContent = "--";
    if (studyState) studyState.textContent = "--";
    if (studyTip) studyTip.textContent = "--";
  }
}

function renderTrendChart(items) {
  items = items.filter(item => item.score != null && Number.isFinite(Number(item.score)));
  const box = document.getElementById("scoreTrend");
  if (!box) return;
  if (!items.length) {
    studentMessage(box, t("empty"));
    return;
  }

  const width = Math.min(840, Math.max(300, box.clientWidth - 16));
  const height = 220;
  const padding = 32;
  const maxScore = Math.max(...items.map(i => i.score ?? 0), 100);
  const minScore = Math.min(...items.map(i => i.score ?? 0), 0);
  const range = Math.max(1, maxScore - minScore);

  const stepX = (width - padding * 2) / Math.max(1, items.length - 1);
  const points = items.map((item, idx) => {
    const x = items.length === 1 ? width / 2 : padding + stepX * idx;
    const y = height - padding - ((item.score - minScore) / range) * (height - padding * 2);
    return { x, y, label: item.label || "" };
  });

  const path = points.map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const dots = points.map((p, idx) => {
    const item = items[idx] || {};
    const score = item.score != null ? item.score : "--";
    const title = studentEscape(item.title || "");
    const label = studentEscape(item.label || "");
    return `<circle tabindex="0" aria-label="${title} ${label} ${score}" class="trend-point" cx="${p.x}" cy="${p.y}" r="4" data-score="${score}" data-title="${title}" data-label="${label}" />`;
  }).join("");
  const labels = points.filter((p,i) => width > 480 || points.length <= 6 || i % 2 === 0).map(p => `<text x="${p.x}" y="${height - 6}" text-anchor="middle">${studentEscape(p.label)}</text>`).join("");

  box.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" class="trend-svg" role="img" aria-label="${t("trendTitle")}">
      ${[0, .25, .5, .75, 1].map(v => {
        const y = padding + v * (height - 2 * padding);
        return `<text x="${padding - 8}" y="${y + 4}" text-anchor="end">${Math.round(maxScore - v * range)}</text>
          <path d="M${padding},${y} h${width - 2 * padding}" stroke="#e4e9f4" stroke-dasharray="4 4"/>`;
      }).join("")}
      <path d="${path}" class="trend-line"></path>
      ${dots}
      ${labels}
    </svg>
  `;

  const tooltip = document.createElement("div");
  tooltip.className = "trend-tooltip";
  tooltip.id = "trendTooltip";
  box.appendChild(tooltip);

  box.querySelectorAll(".trend-point").forEach(point => {
    const showTooltip = () => {
      const score = point.getAttribute("data-score") || "--";
      const title = point.getAttribute("data-title") || "";
      const label = point.getAttribute("data-label") || "";
      const rect = box.getBoundingClientRect();
      const { left, top, width } = point.getBoundingClientRect();
      const x = left + width / 2 - rect.left;
      const y = top - rect.top;
      tooltip.textContent = `${title || t("homework")}: ${score}${label ? ` · ${label}` : ""}`;
      const edge = tooltip.offsetWidth / 2 + 4;
      tooltip.style.left = `${Math.max(edge, Math.min(rect.width - edge, x))}px`;
      tooltip.style.top = `${y - 12}px`;
      tooltip.classList.add("show");
    };
    point.addEventListener("focus", showTooltip);
    point.addEventListener("mouseenter", showTooltip);
    point.addEventListener("blur", () => tooltip.classList.remove("show"));
    point.addEventListener("mouseleave", () => {
      tooltip.classList.remove("show");
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  requireLogin();
  applySystemSettings();
  loadStudentProfile();
  applyPageI18n();
  renderScores();
  if (i18n) {
    i18n.onLocaleChange(() => {
      applyPageI18n();
      renderScores();
    });
  }
});
