(() => {
  const en = window.I18N.getLocale() === "en";
  const labels = {
    dashboardTitle: ["学情分析", "Learning analytics"],
    dashboardSub: ["查看近 7 天的作业表现与班级趋势。", "Track class activity and results over the last 7 days."],
    welcomeText: ["从备课到批改，安排今天的教学任务。", "Plan a lesson, create exercises or review student work."],
    newLesson: ["新建教案", "New lesson"],
    newExercise: ["设计习题", "Create exercises"],
    goReview: ["批改作业", "Review work"],
    refresh: ["刷新", "Refresh"],
    export: ["导出班级 CSV", "Export classes CSV"],
    kpiStudentsLabel: ["在册学生", "Enrolled"],
    active: ["近 7 天活跃", "Active in 7 days"],
    kpiSubmitLabel: ["作业提交率", "Submission rate"],
    kpiSubmitHint: ["近 7 天", "Last 7 days"],
    kpiAccuracyLabel: ["平均正确率", "Mean accuracy"],
    kpiAccuracyHint: ["近 7 天", "Last 7 days"],
    kpiRiskLabel: ["需关注学生", "At risk"],
    kpiRiskHint: ["近 7 天预警", "Alerts in 7 days"],
    monthTrendTitle: ["近 30 天趋势", "Last 30 days"],
    weekTrendTitle: ["近 7 天趋势", "Last 7 days"],
    rewardTitle: ["表扬名单", "Student highlights"],
    rewardSub: ["提交、正确率与进步表现", "Submissions, accuracy and progress"],
    adviceTitle: ["教学建议", "Teaching suggestions"],
    adviceSub: ["薄弱知识点与巩固方法", "Topics to revisit"],
    classOverviewTitle: ["班级概览", "Class overview"],
    classOverviewSub: ["累计提交过作业的学生占比、平均正确率及近期预警人数", "Students who have submitted work, overall accuracy and recent alerts"],
    tableClass: ["班级", "Class"],
    tableStudents: ["学生人数", "Students"],
    tableSubmit: ["提交学生占比", "Students submitting"],
    tableAccuracy: ["平均正确率", "Mean accuracy"],
    tablePending: ["需关注人数", "At risk"],
    noData: ["有作业记录后，这里将显示趋势。", "Trends appear once assignments are available."],
    submitRate: ["提交率", "Submission"],
    accuracyRate: ["正确率", "Accuracy"],
    noPraise: ["暂无表扬记录", "No highlights yet"],
    noAdvice: ["暂无教学建议", "No suggestions yet"],
    noClasses: ["尚未创建班级", "No classes yet"],
    praise: ["表扬", "Praise"],
    all: ["全部", "All"],
    loading: ["正在加载学情…", "Loading analytics…"],
    loadFailed: ["学情暂时无法加载，请点击刷新重试。", "Analytics could not be loaded. Select Refresh to try again."],
  };
  const t = key => labels[key][en ? 1 : 0];
  const byId = id => document.getElementById(id);
  const make = (tag, className, value = "") => {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = value;
    return el;
  };
  const refreshBtn = byId("btnRefresh");
  const exportBtn = byId("btnExport");
  const notice = byId("dashboardNotice");
  const month = byId("monthTrendChart");
  const week = byId("weekTrendChart");
  const classTable = byId("classTable").tBodies[0];
  const name = document.querySelector(".username").textContent;
  byId("teacherWelcome").textContent = en ? `Welcome back, ${name}` : `你好，${name}`;
  document.querySelectorAll("[data-i18n-page]").forEach(el => el.textContent = t(el.dataset.i18nPage));
  let classes = [];

  function renderChart(box, data, bars) {
    box.replaceChildren();
    if (!data.length) {
      box.append(make("div", "muted", t("noData")));
      return;
    }
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 470 204");
    svg.setAttribute("class", "trend-svg");
    svg.setAttribute("aria-label", t(bars ? "weekTrendTitle" : "monthTrendTitle"));
    const draw = (tag, attrs, label) => {
      const el = document.createElementNS(svg.namespaceURI, tag);
      for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
      if (label != null) el.textContent = label;
      svg.append(el);
      return el;
    };
    const scale = 424 / data.length;
    const x = i => 40 + (i + .5) * scale;
    const y = value => 171 - Math.min(100, Math.max(0, Number(value) || 0)) * 1.58;
    for (const tick of [0, 25, 50, 75, 100]) {
      draw("line", { x1: 40, y1: y(tick), x2: 464, y2: y(tick), stroke: "#e4e8f2", "stroke-dasharray": "4 4" });
      draw("text", { x: 34, y: y(tick) + 4, "text-anchor": "end" }, `${tick}%`);
    }
    for (const key of ["submit", "accuracy"]) {
      if (!bars) {
        draw("polyline", {
          points: data.map((item, i) => `${x(i)},${y(item[key])}`).join(" "),
          class: `trend-line ${key}`,
        });
      }
      data.forEach((item, i) => {
        const top = y(item[key]);
        if (bars) {
          draw("rect", { x: x(i) + (key === "submit" ? -14 : 2), y: top, width: 12, height: y(0) - top, rx: 4, class: key });
        } else {
          draw("circle", { cx: x(i), cy: top, r: 2.45, class: key });
        }
      });
    }
    const tooltip = make("div", "trend-tooltip");
    tooltip.hidden = true;
    data.forEach((item, i) => {
      if (bars || i % 6 === 0 || i === data.length - 1) {
        draw("text", { x: x(i), y: 196, "text-anchor": "middle" }, item.day);
      }
      const info = `${item.day}\n${t("submitRate")} ${item.submit}%\n${t("accuracyRate")} ${item.accuracy}%`;
      const target = draw("rect", {
        x: x(i) - scale / 2, y: 0, width: scale, height: 200,
        class: "chart-target", tabindex: "0", role: "img", "aria-label": info,
      });
      function show() {
        tooltip.textContent = info;
        tooltip.hidden = false;
        const centre = box.clientWidth * x(i) / 470;
        tooltip.style.left = `${Math.max(0, Math.min(box.clientWidth - tooltip.offsetWidth, centre - tooltip.offsetWidth / 2))}px`;
      }
      target.onpointerenter = target.onfocus = target.onclick = show;
      target.onpointerleave = target.onblur = () => { tooltip.hidden = true; };
    });
    box.append(svg, tooltip);
  }

  function renderLists(praises, advice) {
    const praiseList = byId("praiseList");
    const adviceList = byId("teacherAdviceList");
    praiseList.replaceChildren();
    adviceList.replaceChildren();
    if (!praises.length) praiseList.append(make("div", "muted", t("noPraise")));
    if (!advice.length) adviceList.append(make("div", "muted", t("noAdvice")));
    for (const row of praises) {
      const card = make("div", "risk-item");
      const person = make("div", "risk-main");
      person.append(
        make("div", "risk-name", row.name),
        make("div", "risk-meta", `${row.className} · ${t("submitRate")} ${row.submit}% · ${t("accuracyRate")} ${row.accuracy}%`),
      );
      card.append(person, make("span", "tag", t("praise")));
      praiseList.append(card);
    }
    advice.forEach((line, index) => {
      const card = make("div", "advice-item");
      card.append(make("span", "advice-index", index + 1), make("span", "advice-text", line));
      adviceList.append(card);
    });
  }

  function classValues(row) {
    const rate = row.total ? Math.round(100 * row.submitted / row.total) : 0;
    return [row.name, row.total, `${rate}%`, `${row.accuracy}%`, row.risk];
  }

  function renderClasses(filter = null) {
    const tabs = byId("classTabs");
    tabs.replaceChildren();
    classTable.replaceChildren();
    if (!classes.length) {
      const row = classTable.insertRow();
      const cell = row.insertCell();
      cell.colSpan = 5;
      cell.textContent = t("noClasses");
      return;
    }
    for (const entry of [null, ...classes]) {
      const active = entry === filter;
      const button = make("button", active ? "active" : "", entry ? entry.name : t("all"));
      button.setAttribute("aria-pressed", String(active));
      button.onclick = () => {
        const index = Array.from(tabs.children).indexOf(button);
        renderClasses(entry);
        tabs.children[index].focus({ preventScroll: true });
      };
      tabs.append(button);
    }
    for (const entry of filter ? [filter] : classes) {
      const row = classTable.insertRow();
      const values = classValues(entry);
      const risk = values.pop();
      values.forEach(value => { row.insertCell().textContent = value; });
      row.insertCell().append(make("span", `pill ${risk > 3 ? "red" : risk > 1 ? "orange" : "green"}`, risk));
    }
  }

  exportBtn.addEventListener("click", () => {
    const headers = ["tableClass", "tableStudents", "tableSubmit", "tableAccuracy", "tablePending"].map(t);
    const rows = [headers, ...classes.map(classValues)];
    function quote(value) {
      const raw = String(value);
      const safe = /^[\s\u0000]*[=+\-@]/.test(raw) ? "'" + raw : raw;
      return '"' + safe.replaceAll('"', '""') + '"';
    }
    const csv = rows.map(row => row.map(quote).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `class-overview-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  async function refresh() {
    if (refreshBtn.disabled) return;
    refreshBtn.disabled = exportBtn.disabled = true;
    notice.hidden = true;
    for (const box of [month, week]) box.replaceChildren(make("div", "muted", t("loading")));
    try {
      const res = await fetch(`/api/class/overview?lang=${en ? "en" : "zh"}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
      });
      if (res.status === 401) { location.replace("../login.html"); return; }
      const result = await res.json();
      if (!res.ok || result.code !== 0) throw new Error("Overview unavailable");
      const data = result.data;
      const kpi = data.overview;
      byId("kpiStudents").textContent = kpi.students;
      byId("kpiActiveHint").textContent = `${t("active")} · ${kpi.active}`;
      byId("kpiSubmit").textContent = `${kpi.submitRate}%`;
      byId("kpiAccuracy").textContent = `${kpi.accuracyAvg}%`;
      byId("kpiRisk").textContent = kpi.risk;
      renderChart(month, data.monthly || [], false);
      renderChart(week, data.weekly || [], true);
      renderLists(data.praises || [], data.teacherAdvice || []);
      classes = data.classes || [];
      renderClasses();
      exportBtn.disabled = classes.length === 0;
    } catch {
      for (const id of ["kpiStudents", "kpiActiveHint", "kpiSubmit", "kpiAccuracy", "kpiRisk"]) byId(id).textContent = "—";
      for (const box of [month, week, byId("classTabs"), classTable, byId("praiseList"), byId("teacherAdviceList")]) box.replaceChildren();
      notice.textContent = t("loadFailed");
      notice.hidden = false;
    } finally {
      refreshBtn.disabled = false;
    }
  }
  refreshBtn.addEventListener("click", refresh);
  refresh();
})();
