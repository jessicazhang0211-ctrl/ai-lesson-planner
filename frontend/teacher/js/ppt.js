(() => {
  const en = window.I18N.getLocale() === "en";
  const copy = {
    title: ["课件制作", "Slide builder"],
    sub: ["从最近的教案提取课堂活动，或手动输入大纲。预览后下载可编辑的 PowerPoint 课件。", "Start from a lesson or write an outline. Preview and download editable PowerPoint slides."],
    lesson: ["导入教案", "Import a lesson"],
    choose: ["选择最近的教案（可选）", "Select a recent lesson (optional)"],
    outline: ["课件大纲", "Outline"],
    demo: ["填入示例", "Try an example"],
    guide: ["每页第一行是标题，其余为正文。用空行分隔幻灯片。大纲只在当前页面编辑，离开前请下载。", "Use a heading on the first line of each slide and a blank line between slides. Download before leaving this page."],
    preview: ["课件预览", "Preview"],
    indigo: ["靛蓝", "Indigo"], pine: ["松绿", "Pine"], cocoa: ["栗棕", "Chestnut"],
    next: ["下一页", "Next"], previous: ["上一页", "Previous"],
    download: ["下载 PowerPoint", "Download PowerPoint"],
    sample: ["分数的初步认识\n把一张纸平均分给两位同学。\n每人得到这张纸的几分之几？\n\n动手试一试\n沿中线对折，再对折一次。\n展开后，给其中的一份涂色。\n\n课堂小结\n说说分子和分母各代表什么。", "Introduction to fractions\nShare one sheet of paper equally between two classmates.\nWhat fraction does each person have?\n\nTry it\nFold a sheet in half, then fold it in half again.\nOpen the paper and shade one part.\n\nExit ticket\nExplain what the numerator and denominator tell you."],
    replace: ["替换正在编辑的大纲？", "Replace the current outline?"],
    empty: ["输入大纲或选择教案", "Enter an outline or choose a lesson"],
    offline: ["教案列表暂时无法加载，仍可手动编辑大纲。", "Lesson history is unavailable. You can still enter an outline."],
    overflow: ["请把较长的页面拆成多页，每页的标题建议不超过两行。", "Use shorter headings and split longer slides with blank lines."],
    pending: ["正在制作课件…", "Building slides…"],
    error: ["导出失败。请保留当前页面，重试下载。", "Export failed. Keep this page open and try downloading again."],
    theme: ["课件配色", "Slide colours"],
    objective: ["学习目标", "Learning goals"],
    activity: ["课堂活动", "Class activity"],
    practice: ["课堂练习", "Practice"],
    homework: ["课后任务", "Homework"],
  };
  const t = key => copy[key][en ? 1 : 0];
  const byId = id => document.getElementById(id);
  const source = byId("sourceLesson");
  const outline = byId("outline");
  const palette = byId("palette");
  const notice = byId("slideNotice");
  const download = byId("exportSlides");
  const themes = { indigo: ["4338CA", "F2F2FF"], pine: ["096455", "EAFAF3"], cocoa: ["913F22", "FFF3E8"] };
  document.querySelectorAll("[data-ppt]").forEach(el => { el.textContent = t(el.dataset.ppt); });
  palette.setAttribute("aria-label", t("theme"));
  outline.placeholder = t("sample");
  let pages = [];
  let current = 0;
  let exporting = false;

  // Only include classroom-facing content from generated JSON, leaving out
  // teacher-only notes, validation metadata and exercise answers.
  function fromLesson(lesson) {
    const content = String(lesson.content || "").trim();
    const title = lesson.topic || lesson.title || t("activity");
    let plan;
    try {
      plan = JSON.parse(content.replace(/^```(?:json)?\s*|\s*```$/g, ""));
    } catch {
      return content || title;
    }
    if (!plan || typeof plan !== "object") return content;
    const result = [plan.lesson_title || plan.title || plan.topic || title];
    function add(heading, values) {
      const lines = [values].flat().filter(v => typeof v === "string" && v.trim());
      if (lines.length) result.push([heading, ...lines].join("\n"));
    }
    add(t("objective"), plan.learning_objectives || plan.objectives);
    const steps = plan.teaching_sequence?.length ? plan.teaching_sequence : plan.steps;
    if (Array.isArray(steps)) {
      for (const [index, step] of steps.entries()) {
        if (!step) continue;
        const body = step.student_activities?.length ? step.student_activities
          : step.content || plan.steps?.[index]?.content || (step.teacher_actions?.length ? step.teacher_actions : step.purpose);
        add(step.phase || step.title || t("activity"), body);
      }
    }
    if (Array.isArray(plan.exercises)) {
      plan.exercises.forEach(q => add(t("practice"), typeof q === "string" ? q : q?.question || q?.stem));
    }
    add(t("homework"), [plan.homework?.main_task, plan.homework?.extension]);
    return result.join("\n\n");
  }

  function render() {
    const page = pages[current];
    const [accent, paper] = themes[palette.value];
    const slide = byId("slide");
    slide.style.setProperty("--accent", "#" + accent);
    slide.style.setProperty("--paper", "#" + paper);
    byId("slideHeading").textContent = page?.heading || t("empty");
    byId("slideText").textContent = page?.body || "";
    byId("counter").textContent = `${page ? current + 1 : 0} / ${pages.length}`;
    byId("previous").disabled = current === 0;
    byId("next").disabled = current >= pages.length - 1;
    download.disabled = !page || exporting;
    notice.textContent = slide.scrollHeight > slide.clientHeight + 2 ? t("overflow") : "";
  }

  function parse() {
    pages = outline.value.trim().split(/\n\s*\n/).filter(Boolean).map(group => {
      const [heading, ...lines] = group.trim().split("\n");
      return { heading, body: lines.join("\n") };
    });
    current = Math.max(0, Math.min(pages.length - 1, current));
    render();
  }

  function fill(text) {
    if (outline.value.trim() && !confirm(t("replace"))) return;
    outline.value = text;
    current = 0;
    parse();
  }

  byId("demo").onclick = () => fill(t("sample"));
  byId("previous").onclick = () => { current--; render(); };
  byId("next").onclick = () => { current++; render(); };
  outline.oninput = parse;
  palette.onchange = render;

  async function loadLessons() {
    try {
      const response = await fetch("/api/lesson/history", {
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
      });
      const result = await response.json();
      if (!response.ok || result.code !== 0 || !Array.isArray(result.data)) throw new Error();
      result.data.forEach((item, index) => {
        const date = String(item.created_at || "").slice(0, 10);
        source.add(new Option(`${item.topic || item.title} · ${date}`, String(index)));
      });
      source.onchange = () => {
        if (source.value !== "") fill(fromLesson(result.data[Number(source.value)]));
        source.value = "";
      };
    } catch {
      notice.textContent = t("offline");
    }
  }

  function loadPptx() {
    if (window.PptxGenJS) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "/vendor/pptxgen.bundle.js";
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }

  async function exportSlides() {
    if (!pages.length || exporting) return;
    exporting = download.disabled = true;
    notice.textContent = t("pending");
    const snapshot = pages;
    const [accent, paper] = themes[palette.value];
    try {
      await loadPptx();
      const deck = new window.PptxGenJS();
      deck.layout = "LAYOUT_WIDE";
      deck.title = snapshot[0].heading;
      deck.author = "AI Lesson Planner";
      const textStyle = { x: 0.85, w: 11.65, margin: 0, color: accent, fontFace: en ? "Arial" : "Microsoft YaHei", fit: "shrink", valign: "top" };
      for (const page of snapshot) {
        const slide = deck.addSlide();
        slide.background = { color: paper };
        slide.addShape(deck.ShapeType.rect, { x: 0, y: 0, w: 0.13, h: 7.5, fill: { color: accent }, line: { transparency: 100 } });
        slide.addText("AI Lesson Planner", { ...textStyle, y: 0.66, h: 0.4, fontSize: 16, bold: true });
        slide.addText(page.heading, { ...textStyle, y: 1.45, h: 1.45, fontSize: 40, bold: true });
        slide.addText(page.body, { ...textStyle, y: 3, h: 3.85, color: "172340", fontSize: 25, paraSpaceAfter: 7 });
      }
      const name = deck.title.replace(/[\\/:*?"<>|\u0000-\u001F]/g, "_").slice(0, 80);
      await deck.writeFile({ fileName: `${name || "lesson"}.pptx` });
      notice.textContent = "";
    } catch {
      notice.textContent = t("error");
    } finally {
      exporting = false;
      download.disabled = !pages.length;
    }
  }
  download.onclick = exportSlides;
  parse();
  loadLessons();
})();
