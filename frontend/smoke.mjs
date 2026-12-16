// Run after npm run build. Only the static build and in-browser fixtures are used.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { preview } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));
const captures = process.env.PLANNER_SCREENSHOTS;
const browser = await chromium.launch(process.env.CHROME_PATH
  ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
const server = await preview({ root, preview: { host: "127.0.0.1", port: 0, open: false } });
const origin = "http://127.0.0.1:" + server.httpServer.address().port;
const page = await browser.newPage({ baseURL: origin, viewport: { width: 1440, height: 940 } });
page.setDefaultTimeout(10000);
const errors = [];
page.on("pageerror", err => errors.push(page.url() + " " + err.message));
page.on("dialog", async d => { errors.push(d.message()); await d.dismiss(); });
page.on("response", r => { if (r.status() >= 400) errors.push(r.url() + " " + r.status()); });
const days = Array.from({ length: 30 }, (_, i) => ({
  day: "11/" + (i + 1), submit: 76 + Math.round(12 * Math.sin(i * .9) + i / 4),
  accuracy: 60 + Math.round(9 * Math.cos(i) + i / 2)
}));
const lesson = { title: "认识四分之一", objectives: ["用折纸表示四分之一。"],
  steps: [{ title: "动手试一试", content: "请将正方形纸对折两次，给其中一份涂色。" }],
  teaching_sequence: [{phase: "动手试一试", student_activities: [], teacher_actions: ["请折纸。"]}],
  exercises: [{question: "把纸平均分成四份，每份占整体的几分之几？", answer: "1/4"}] };
const model = "gpt-6-sol";
const fixture = {
  "/api/class/overview": { overview: { students: 86, active: 82, submitRate: 92, accuracyAvg: 85, risk: 3 },
    monthly: days, weekly: days.slice(-7), classes: [{ name: "三年级一班", total: 42, submitted: 39, accuracy: 86, risk: 1 }] },
  "/api/lesson/model": { model, provider: "OpenAI" },
  "/api/exercise/model": { model: "gpt-5-mini", provider: "OpenAI" },
  "/api/lesson/history": [],
  "/api/lesson/1/versions": { versions: [] },
  "/api/student/assignments": [{ publish_id: 1, title: "认识四分之一", class_name: "三年级一班", status: "pending", resource_type: "exercise" }],
  "/api/student/overview": { avg_score_week: 92, latest_score: 96, analysis: { weak_spot: "分数的意义", study_state: "学习进度稳定", study_tip: "用折纸练习等分。" } },
  "/api/user/me": { id: 1, name: "林老师", email: "teacher@example.test" }
};
let fontRequests = 0;
await page.route("**/*", async route => {
  const req = route.request();
  const url = new URL(req.url());
  if (url.origin !== origin) return route.abort();
  if (url.pathname.endsWith(".ttf")) fontRequests++;
  if (!url.pathname.startsWith("/api/")) return route.continue();
  let data = fixture[url.pathname] ?? [];
  if (url.pathname === "/api/auth/login") {
    const student = !!req.postDataJSON().stu_id;
    // The exercise page reads expiry locally before calling the simulated API.
    const claims = Buffer.from(JSON.stringify({exp: Date.now() / 1000 + 300})).toString("base64url");
    data = {token: "fixture." + claims + ".fixture", user: {role: student ? "student" : "teacher", name: student ? "小林" : "林老师", id: student ? 2 : 1}};
  }
  if (url.pathname === "/api/lesson/generate") {
    data = {lesson_id: 1, lesson_plan_json: lesson, lesson_plan: JSON.stringify(lesson), generation_model: model};
    fixture["/api/lesson/history"] = [{id: 1, topic: lesson.title, content: data.lesson_plan, generation_model: model}];
  }
  return route.fulfill({ json: {code: 0, data} });
});

async function capture(name) {
  if (!captures) return;
  await fs.mkdir(captures, { recursive: true });
  await page.screenshot({path: path.join(captures, name + ".png")});
}
async function fits(name) {
  await page.waitForTimeout(120);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (overflow > 1) errors.push(name + " exceeds viewport by " + overflow);
}
async function download(selector, signature, name) {
  const [file] = await Promise.all([page.waitForEvent("download", { timeout: 30000 }), page.click(selector)]);
  const buffer = await fs.readFile(await file.path());
  assert.equal(buffer.subarray(0, Buffer.byteLength(signature)).toString(), signature);
  if (captures) await file.saveAs(path.join(captures, name));
}
try {
  await page.goto("/");
  await page.waitForSelector("#email");
  await capture("login");
  await page.click(".language");
  assert.equal(await page.textContent("h1"), "Welcome back");
  await page.click(".language");
  await page.click(".auth-switch a");
  await page.fill("#name", "林老师");
  await page.fill("#email", "teacher@example.test");
  for (const field of ["#password", "#confirm"]) await page.fill(field, "demo");
  await page.click("#submitBtn");
  await page.waitForSelector("[role=alert]");
  for (const field of ["#password", "#confirm"]) await page.fill(field, "DemoTest1!");
  await page.click("#submitBtn");
  await page.waitForSelector("#loginForm");
  assert.equal(await page.inputValue("#email"), "teacher@example.test");
  await page.fill("#password", "DemoTest1!");
  await page.click("#submitBtn");
  await page.waitForSelector("#weekTrendChart svg");
  await capture("teacher");
  await download("#btnExport", "\uFEFF", "class.csv");
  await page.click('#sidebar a[href="./lesson.html"]');
  await page.waitForSelector('[data-generation-model-name="gpt-6-sol"]');
  await capture("planner");
  await page.click("#exampleBtn");
  await page.click("#genBtn");
  await page.waitForSelector("#historyList .hitem");
  assert.match(await page.textContent("#output"), /四分之一/);
  assert.ok(await page.evaluate(() => typeof window.renderMathInElement === "function"));
  for (let i=1; i<=2; i++) await download("#downloadPdfBtn", "%PDF", "lesson-" + i + ".pdf");
  assert.equal(fontRequests, 1);
  await page.goto("/teacher/ppt.html");
  await page.selectOption("#sourceLesson", "0");
  assert.match(await page.inputValue("#outline"), /四分之一/);
  assert.match(await page.inputValue("#outline"), /正方形纸/);
  await page.click("#next");
  await capture("slides");
  await download("#exportSlides", "PK", "slides.pptx");
  console.log("Teacher sign-in, analytics, generation, PDF reuse and presentation passed");
  await page.setViewportSize({width: 375, height: 812});
  for (const name of ["index","lesson","exercise","ppt","settings","class_management","knowledge","resource","review","validation"]) {
    await page.goto("/teacher/" + name + ".html");
    await page.waitForSelector(".topbar .logo");
    await fits(name);
    if (name === "lesson") await capture("lesson-mobile");
  }
  await page.goto("/login.html");
  await page.waitForSelector("#loginForm");
  await capture("login-mobile");
  await page.click("#studentLink");
  await page.fill("#stuId", "demo");
  await page.fill("#password", "DemoTest1!");
  await page.click("#submitBtn");
  await page.waitForSelector("#taskList .task-item");
  await fits("student");
  await capture("student-mobile");
  await page.setViewportSize({width: 1440, height: 940});
  await capture("student");
  await page.click("#btnQuickPractice");
  await page.waitForURL("**/student/practice.html");
  console.log("Student sign-in, task list, practice and responsive layouts checked");
  const progress = await browser.newPage();
  await progress.goto(pathToFileURL(path.join(root, "../test/generation_progress_test.html")).href);
  const results = progress.locator("#results");
  assert.equal(await results.getAttribute("data-status"), "passed", await results.innerText());
  console.log(await results.innerText());
  assert.deepEqual(errors, []);
} finally {
  if (errors.length) console.error(errors);
  await browser.close();
  server.httpServer.close();
}
