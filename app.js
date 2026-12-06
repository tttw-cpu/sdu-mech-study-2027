"use strict";

const modules = [
  ...(window.studyFundamentals || []),
  ...(window.studyAdvanced || []),
  ...(window.studyEnglish || [])
];
const groupColors = {
  "专业基础": "base",
  "先进制造": "advanced",
  "英语与考核": "english"
};
const types = [
  ["概念辨析", "说清定义和适用条件，再给出关键区别。也可用来练名词解释、填空与判断。", "base"],
  ["计算推导", "列出已知量与单位，写模型和代入过程，检查结果量纲。", "base"],
  ["工艺设计", "从材料、形状和精度出发，安排基准、工序和检验。", "base"],
  ["误差诊断", "按误差源提出假设，控制变量并说明如何验证。", "base"],
  ["比较论述", "用共同指标比较机理、适用工况和成本，给出取舍。", "advanced"],
  ["英语阅读", "从摘要提取目的、方法、定量结果与限制。", "english"],
  ["英汉互译", "保留术语、单位、比较对象及原文的因果强度。", "english"],
  ["英语表达", "用完整短句说明研究问题、个人贡献、结果与下一步。", "english"],
  ["材料准备", "核对外语证明及科研材料的有效性、格式和版本。", "english"]
];
const byId = (id) => document.getElementById(id);
const search = byId("search");
const typeFilter = byId("type-filter");
const topicView = byId("topic-view");
const entries = modules.flatMap((module) => module.topics.map((topic, index) => ({
  module, topic, key: module.id + "-" + (index + 1)
})));
const progressKey = "sdu-mech-study-2027-reviewed";
let activeModule = modules[0]?.id || "";
let reviewed = readProgress();

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey) || "[]");
    return new Set(Array.isArray(saved) ? saved.filter((key) => entries.some((entry) => entry.key === key)) : []);
  } catch {
    return new Set();
  }
}

function el(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function moduleButton(module, isMap) {
  const button = el("button", (isMap ? "map-node " : "module-link ") + groupColors[module.group]);
  button.type = "button";
  button.dataset.module = module.id;
  if (isMap) button.setAttribute("aria-label", module.title);
  button.append(el("span", "module-dot"), el("span", "", isMap ? module.short : module.title));
  if (!isMap) button.append(el("span", "count", module.topics.length));
  return button;
}

function buildMap() {
  const map = byId("knowledge-map");
  const positions = {
    cut: [17, 28], process: [13, 50], quality: [17, 72], assemble: [32, 87],
    precision: [32, 13], special: [68, 13], digital: [84, 28], intelligent: [87, 50],
    english: [83, 72], interview: [68, 87]
  };
  const spokes = [];
  for (const module of modules) {
    if (!positions[module.id]) continue;
    const [x, y] = positions[module.id];
    const spoke = el("div", "spoke");
    const button = moduleButton(module, true);
    button.style.left = x + "%";
    button.style.top = y + "%";
    spokes.push({ spoke, button, x, y });
    map.append(spoke, button);
  }
  const alignSpokes = () => {
    const { width, height } = map.getBoundingClientRect();
    for (const { spoke, button, x, y } of spokes) {
      const inset = button.offsetWidth / 2 + 2;
      const left = Math.max(inset, Math.min(x * width / 100, width - inset));
      const dx = left - width / 2;
      const dy = (y - 50) * height / 100;
      button.style.left = left + "px";
      spoke.style.width = Math.hypot(dx, dy) + "px";
      spoke.style.transform = "rotate(" + Math.atan2(dy, dx) + "rad)";
    }
  };
  alignSpokes();
  if ("ResizeObserver" in window) new ResizeObserver(alignSpokes).observe(map);
  else window.addEventListener("resize", alignSpokes);
}

function buildDirectory() {
  const directory = byId("modules");
  for (const group of Object.keys(groupColors)) {
    const section = el("div", "module-group");
    section.append(el("h3", "", group));
    modules.filter((module) => module.group === group).forEach((module) => section.append(moduleButton(module, false)));
    directory.append(section);
  }
}

function buildTypes() {
  for (const [name, approach, color] of types) {
    const count = entries.filter(({ topic }) => topic.type === name).length;
    if (!count) continue;
    const option = el("option", "", name);
    option.value = name;
    typeFilter.append(option);
    const button = el("button", "type-card " + color);
    button.type = "button";
    button.dataset.type = name;
    const title = el("span", "type-title");
    title.append(el("span", "module-dot"), el("span", "", name), el("span", "type-count", count + " 项"));
    button.append(title, el("p", "", approach));
    byId("types").append(button);
  }
}

function updateProgress() {
  byId("nav-count").textContent = reviewed.size;
  byId("progress-label").textContent = reviewed.size + " / " + entries.length;
  byId("study-progress").max = entries.length || 1;
  byId("study-progress").value = reviewed.size;
}

const mathNamespace = "http://www.w3.org/1998/Math/MathML";

function mathNode(tag, ...children) {
  const node = document.createElementNS(mathNamespace, tag);
  node.append(...children);
  return node;
}

function mathTokens(text) {
  const tokens = text.match(/[\p{L}\p{M}]+(?:_(?:\{[^{}]+\}|[\p{L}\d]+))?(?:\^[a-zA-Z0-9]+)?|\d+(?:\.\d+)?|[^\s]/gu) || [];
  return tokens.map((token) => {
    if (/^\d/.test(token)) return mathNode("mn", token);
    if (!/^\p{L}/u.test(token)) return mathNode("mo", token);
    const [base, subscript, exponent] = token.match(/^([^_^]+)(?:_([^\^]+))?(?:\^(.+))?$/u).slice(1);
    let symbol = mathNode(/\p{Script=Han}/u.test(base) ? "mtext" : "mi", base);
    if (subscript) {
      const text = subscript.replace(/^\{|\}$/g, "");
      symbol = mathNode("msub", symbol, mathNode(/^\d+$/.test(text) ? "mn" : "mtext", text));
    }
    if (exponent) symbol = mathNode("msup", symbol, mathNode(/^\d+$/.test(exponent) ? "mn" : "mi", exponent));
    return symbol;
  });
}

function mathRow(parts) {
  const row = mathNode("mrow");
  for (const part of parts) {
    if (typeof part === "string") row.append(...mathTokens(part));
    else if (Array.isArray(part)) {
      row.append(mathNode("mfrac", mathRow([part[0]]), mathRow([part[1]])));
    } else {
      row.append(mathNode("msqrt", mathRow(part.root)));
    }
  }
  return row;
}

function formulaCards(formulas) {
  const list = el("div", "formula-grid");
  for (const [label, parts, unit, result] of formulas) {
    const card = el("div", "formula-card");
    const header = el("div", "formula-label");
    header.append(el("span", "", label));
    if (unit) header.append(el("span", "formula-unit", unit));
    const math = mathNode("math", mathRow(parts));
    math.setAttribute("display", "block");
    const expression = el("div", "formula-math");
    expression.append(math);
    card.append(header, expression);
    if (result) {
      const value = mathNode("math", mathRow([result]));
      const line = el("div", "formula-result");
      line.append(value);
      card.append(line);
    }
    list.append(card);
  }
  return list;
}

function studyText(text) {
  const paragraph = el("p");
  // Format indexed variables and powers in prose without changing the original wording.
  const script = /([a-zA-Zα-ωΑ-Ω])_([a-zA-Z0-9α-ω]+|前|后|增|减)|\^(\d+(?:\.\d+)?|[a-zA-Z])/g;
  let start = 0;
  for (const match of text.matchAll(script)) {
    paragraph.append(text.slice(start, match.index));
    if (match[3]) {
      paragraph.append(el("sup", "", match[3]));
    } else {
      const variable = el("span", "formula-variable", match[1]);
      variable.append(el("sub", "", match[2]));
      paragraph.append(variable);
    }
    start = match.index + match[0].length;
  }
  paragraph.append(text.slice(start));
  return paragraph;
}

function studyBlock(heading, content, extraClass = "", formulas) {
  const block = el("div", "study-block " + extraClass);
  block.append(el("h4", "", heading));
  if (formulas?.length) block.append(formulaCards(formulas));
  if (content) block.append(studyText(content));
  return block;
}

function renderTopic({ module, topic, key }, showModule) {
  const color = groupColors[module.group];
  const card = el("details", "topic-card");
  const summary = el("summary");
  const reviewedBadge = el("span", "reviewed", reviewed.has(key) ? "已复习" : "");
  summary.append(el("span", "topic-tag " + color, topic.type), el("span", "topic-name", topic.title), reviewedBadge);
  const body = el("div", "topic-body");
  if (showModule) body.append(el("p", "study-block", "所属模块 · " + module.title));
  body.append(studyBlock("知识要点", topic.concept), studyBlock("答题提示", topic.cue, "cue", topic.formulas));
  const exercise = el("div", "exercise");
  const answer = el("details", "answer");
  answer.append(el("summary", "", "查看参考答案"));
  if (topic.steps) answer.append(formulaCards(topic.steps));
  if (topic.answer) answer.append(studyText(topic.answer));
  exercise.append(el("h4", "", "原创练习"), studyText(topic.question), answer);
  const label = el("label", "done-check");
  const check = el("input");
  check.type = "checkbox";
  check.checked = reviewed.has(key);
  check.addEventListener("change", () => {
    if (check.checked) reviewed.add(key);
    else reviewed.delete(key);
    try { localStorage.setItem(progressKey, JSON.stringify([...reviewed])); } catch {}
    reviewedBadge.textContent = check.checked ? "已复习" : "";
    updateProgress();
  });
  label.append(check, document.createTextNode("标记已复习"));
  body.append(exercise, label);
  card.append(summary, body);
  return card;
}

function renderTopics() {
  const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const type = typeFilter.value;
  const showAll = terms.length > 0 || Boolean(type);
  const module = modules.find(({ id }) => id === activeModule);
  const visible = entries.filter((entry) => {
    const topic = entry.topic;
    if (!showAll) return entry.module.id === activeModule;
    if (type && topic.type !== type) return false;
    const text = [entry.module.title, entry.module.group, JSON.stringify(topic)].join(" ").toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  for (const button of document.querySelectorAll(".map-node, .module-link")) {
    button.setAttribute("aria-pressed", String(!showAll && button.dataset.module === activeModule));
  }
  const head = el("div", "topic-head");
  const heading = el("h3", "", showAll ? (type || "搜索结果") : (module?.title || "知识点"));
  heading.tabIndex = -1;
  head.append(heading);
  const description = showAll
    ? "跨模块检索 · " + visible.length + " 项"
    : (module ? module.topics.length + " 项 · " + module.summary : "资料正在加载。");
  const status = el("p", "", description);
  status.setAttribute("role", "status");
  head.append(status);
  topicView.replaceChildren(head);
  if (!visible.length) topicView.append(el("p", "", showAll ? "没有找到相应知识点。可以缩短关键词或更换题型。" : "请刷新页面或检查数据文件。"));
  for (const entry of visible) topicView.append(renderTopic(entry, showAll));
}

function jumpToTopics() {
  topicView.querySelector("h3").focus({ preventScroll: true });
  const target = matchMedia("(max-width: 590px)").matches ? topicView : byId("knowledge");
  target.scrollIntoView({ block: "start" });
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-module], button[data-type]");
  if (!button) return;
  if (button.dataset.module) {
    activeModule = button.dataset.module;
    typeFilter.value = "";
  } else {
    typeFilter.value = button.dataset.type;
  }
  search.value = "";
  renderTopics();
  if (!button.closest(".module-pane") || matchMedia("(max-width: 590px)").matches) jumpToTopics();
});
search.addEventListener("input", renderTopics);
typeFilter.addEventListener("change", renderTopics);
document.querySelector(".filters").addEventListener("submit", (event) => event.preventDefault());

function updateCuttingDemo() {
  const diameter = byId("diameter");
  const feed = byId("feed");
  const rpm = byId("rpm").valueAsNumber;
  const d = diameter.valueAsNumber;
  const f = feed.valueAsNumber;
  const diameterValid = Number.isFinite(d) && diameter.validity.valid;
  const feedValid = Number.isFinite(f) && feed.validity.valid;
  byId("rpm-out").value = rpm.toLocaleString("zh-CN") + " r/min";
  byId("cut-speed").textContent = diameterValid ? (Math.PI * d * rpm / 1000).toFixed(1) : "—";
  byId("feed-speed").textContent = feedValid ? Number((f * rpm).toFixed(2)).toString() : "—";
  byId("cut-meter").value = diameterValid ? rpm / 2000 : 0;
  byId("feed-meter").value = feedValid ? rpm / 2000 : 0;
  byId("demo-note").textContent = diameterValid && feedValid
    ? "以给定加工直径计算。每条进度条的满格对应当前输入下 2,000 r/min 的速度。"
    : "请输入 1–1,000 mm 的直径和 0.01–10 mm/r 的进给量。";
}

for (const field of ["diameter", "feed", "rpm"]) byId(field).addEventListener("input", updateCuttingDemo);
byId("module-total").textContent = modules.length;
byId("topic-total").textContent = entries.length;
byId("type-total").textContent = new Set(entries.map(({ topic }) => topic.type)).size;
buildMap();
buildDirectory();
buildTypes();
renderTopics();
updateProgress();
updateCuttingDemo();
