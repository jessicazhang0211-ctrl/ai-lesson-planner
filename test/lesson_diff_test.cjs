// Run with: node test/lesson_diff_test.cjs
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

let locale = "zh";
const elements = new Map();
function element(id) {
  if (!elements.has(id)) elements.set(id, { innerHTML: "", textContent: "", style: {}, dataset: {}, value: "", addEventListener() {}, classList: { contains: () => false, toggle() {} } });
  return elements.get(id);
}
const context = vm.createContext({
  window: { addEventListener() {} },
  document: { addEventListener() {}, getElementById: element },
  localStorage: { getItem: key => key === "locale" ? locale : null },
  console,
});
vm.runInContext(fs.readFileSync(path.join(__dirname, "../frontend/teacher/js/lesson.js"), "utf8"), context);
const plan = {
  title: "Division lesson", objectives: ["Explain division"],
  steps: [{ title: "Practice", content: "Solve 12 divided by 3." }],
  exercises: [{ question: "12 / 3", answer: "4" }],
};
const withMeta = (body, version = 1) => `__META__${JSON.stringify({ version, workflow_id: 45, teacher_review_required: false })}__\n${body}`;
function detail(before, after) { return { before_content: before, after_content: after, version_from: 1, version_to: 2, created_at: "test", diff: { line_diff: ["-__META__old", "+__META__new"] } }; }
function check(name, test) { test(); console.log("PASS: " + name); }

check("JSON and saved document use the same format with no metadata or false changes", () => {
  const saved = context.formatLessonJsonToDocText(plan);
  const input = detail(withMeta(JSON.stringify(plan, null, 2)), withMeta(saved, 2));
  const original = JSON.stringify(input);
  const diff = context._getDisplayDiff(input);
  assert.equal(diff.unified.length, 0);
  assert(diff.rows.every(row => row.before === row.after && row.beforeType === "equal"));
  context._renderSplit(input, "");
  assert.equal(element("diffBefore").innerHTML, element("diffAfter").innerHTML);
  assert(!element("diffBefore").innerHTML.includes("__META__"));
  assert(!element("diffBefore").innerHTML.includes('"objectives":'));
  assert.equal(JSON.stringify(input), original);
});

check("Real edits are highlighted in both views; paired filtering preserves both versions", () => {
  const saved = context.formatLessonJsonToDocText(plan).replace("Explain division", "Explain remainders");
  const input = detail(withMeta(JSON.stringify(plan)), withMeta(saved, 2));
  const diff = context._getDisplayDiff(input);
  assert.equal(diff.rows.filter(row => row.beforeType === "del").length, 1);
  assert.equal(diff.rows.filter(row => row.afterType === "add").length, 1);
  assert(diff.unified.some(line => line.startsWith("-") && line.includes("Explain division")));
  assert(diff.unified.some(line => line.startsWith("+") && line.includes("Explain remainders")));
  context._renderSplit(input, "remainders");
  assert(element("diffBefore").innerHTML.includes("Explain division"));
  assert(element("diffAfter").innerHTML.includes("Explain remainders"));
  context._renderUnified(input, "");
  assert(!element("diffLines").innerHTML.includes("__META__"));
});

check("Metadata-only edits and line-ending differences do not count as document edits", () => {
  const input = detail(withMeta("First\r\nSecond", 1), withMeta("First\nSecond", 2));
  assert.equal(context._getDisplayDiff(input).unified.length, 0);
});

check("Stored Chinese document headings remain consistent after switching UI to English", () => {
  const saved = context.formatLessonJsonToDocText(plan, "zh");
  locale = "en";
  assert.equal(context._getDisplayDiff(detail(JSON.stringify(plan), saved)).unified.length, 0);
});

check("Stored English document headings remain consistent after switching UI to Chinese", () => {
  const saved = context.formatLessonJsonToDocText(plan, "en");
  locale = "zh";
  assert.equal(context._getDisplayDiff(detail(JSON.stringify(plan), saved)).unified.length, 0);
});

check("Insertions, deletions and blank lines preserve the complete source on each side", () => {
  for (const [before, after] of [["", "New"], ["Old", ""], ["First\n\nLast", "First\nInserted\n\nLast"], ["A\nB\nC", "C\nB\nA"]]) {
    const operations = context._compareLessonLines(before, after);
    assert.equal(operations.filter(op => op.type !== "add").map(op => op.text).join("\n"), before);
    assert.equal(operations.filter(op => op.type !== "del").map(op => op.text).join("\n"), after);
  }
});

check("User-supplied HTML remains escaped in both views", () => {
  const input = detail("<img src=x onerror=alert(1)>", "<script>alert(1)</script>");
  context._renderSplit(input, "");
  context._renderUnified(input, "");
  assert(element("diffBefore").innerHTML.includes("&lt;img"));
  assert(element("diffAfter").innerHTML.includes("&lt;script"));
  assert(!element("diffLines").innerHTML.includes("<script>"));
});

check("Large documents use bounded comparison memory and retain all content", () => {
  const before = Array.from({ length: 1100 }, (_, i) => `Old ${i}`).join("\n");
  const after = Array.from({ length: 1100 }, (_, i) => `New ${i}`).join("\n");
  const operations = context._compareLessonLines(before, after);
  assert.equal(operations.filter(op => op.type !== "add").map(op => op.text).join("\n"), before);
  assert.equal(operations.filter(op => op.type !== "del").map(op => op.text).join("\n"), after);
});
