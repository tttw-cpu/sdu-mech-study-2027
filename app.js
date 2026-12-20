"use strict";

const modules = [...window.studyFundamentals, ...window.studyAdvanced];
const exams = window.mockExams;
const mnemonics = window.studyMnemonics;
const mnemonicByTopic = new Map(mnemonics.flatMap(item => item.topics.map(key => [key, item])));
const entries = modules.flatMap((module) => module.topics.map((topic, index) => ({
  module, topic, key: `${module.id}-${index + 1}`
})));
const storagePrefix = "sdu-mech-study-2027-amt-v3:";
const byId = (id) => document.getElementById(id);
const directory = byId("module-directory");
const map = byId("module-map");
const search = byId("search");
const statusFilter = byId("status-filter");
const topicRows = new Map();
const moduleRows = new Map();
const examRows = new Map();
const sessionValues = new Map();
const optionLetters = "ABCD";

function savedValue(key) {
  if (sessionValues.has(key)) return sessionValues.get(key);
  try {
    return localStorage.getItem(storagePrefix + key);
  } catch {
    showStorageWarning();
    return null;
  }
}

function saveValue(key, value) {
  const text = String(value);
  try {
    localStorage.setItem(storagePrefix + key, text);
  } catch {
    sessionValues.set(key, text);
    showStorageWarning();
  }
}

function showStorageWarning() {
  byId("save-note").textContent = "当前浏览器无法保存进度，刷新或关闭网页后，本次记录会丢失。";
}

const topicPassed = (key) => savedValue("topic:" + key) === "passed";

function examBest(id) {
  const score = Number(savedValue("exam:" + id));
  return Number.isInteger(score) && score > 0 && score <= 100 ? score : 0;
}

function el(tag, className = "", content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function link(href, label, className) {
  const anchor = el("a", className, label);
  anchor.href = href;
  return anchor;
}

function button(label, className, type = "button") {
  const control = el("button", className, label);
  control.type = type;
  return control;
}

// The formula renderer is kept with the knowledge cards.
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
  for (const [label, parts, unit] of formulas) {
    const card = el("div", "formula-card");
    const header = el("div", "formula-label");
    header.append(el("span", "", label));
    if (unit) header.append(el("span", "formula-unit", unit));
    const math = mathNode("math", mathRow(parts));
    math.setAttribute("display", "block");
    const expression = el("div", "formula-math");
    expression.append(math);
    card.append(header, expression);
    list.append(card);
  }
  return list;
}

function studyText(text, tag = "p") {
  const paragraph = el(tag);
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

function explanationList(points) {
  const list = el("ul", "study-points");
  for (const point of points) {
    const separator = point.indexOf("　");
    if (separator > 0 && separator < 22) {
      const item = studyText(point.slice(separator + 1), "li");
      item.prepend(el("strong", "point-label", point.slice(0, separator)));
      list.append(item);
    } else {
      list.append(studyText(point, "li"));
    }
  }
  return list;
}

function reviewLink(topicKey) {
  const { card, entry } = topicRows.get(topicKey);
  const back = link("#" + card.id, "复习 · " + entry.topic.title);
  back.addEventListener("click", () => {
    clearFilters();
    card.open = true;
    card.querySelector("summary").focus({ preventScroll: true });
  });
  return back;
}

function buildMnemonics() {
  const list = byId("mnemonic-list");
  const toggleAll = byId("toggle-mnemonics");
  const cards = [];
  const allOpen = () => cards.every(card => card.open);
  function updateLabel() {
    toggleAll.textContent = allOpen() ? "全部收起" : "全部展开";
  }
  for (const [i, item] of mnemonics.entries()) {
    const card = el("details", "mnemonic");
    card.id = "mnemonic-" + item.topics[0];
    const summary = el("summary");
    summary.append(el("span", "mnemonic-index", String(i + 1).padStart(2, "0")),
      el("span", "mnemonic-title", item.title), el("strong", "mnemonic-phrase", item.cue));
    const links = el("div", "related-topics");
    links.append(...item.topics.map(reviewLink));
    card.append(summary, explanationList(item.points), links);
    card.addEventListener("toggle", updateLabel);
    cards.push(card);
    list.append(card);
    if (location.hash === "#" + card.id) card.open = true;
  }
  toggleAll.addEventListener("click", () => {
    const open = !allOpen();
    for (const card of cards) card.open = open;
    updateLabel();
  });
}

function buildQuestion(question, name, number) {
  const [prompt, options, answer, explanation, topicKey] = question;
  const field = el("fieldset", "question");
  const legend = el("legend");
  legend.append(studyText(number ? `${number}. ${prompt}` : prompt, "span"));
  field.append(legend);
  const choices = options.map((option, index) => {
    const label = el("label", "choice");
    const radio = el("input");
    radio.type = "radio";
    radio.name = name;
    radio.value = index;
    radio.required = index === 0;
    label.append(radio, el("span", "choice-letter", optionLetters[index]), studyText(option, "span"));
    field.append(label);
    return label;
  });
  const review = el("div", "question-review");
  review.hidden = true;
  field.append(review);

  function showReview(selected, includeLink = false) {
    const correct = selected === answer;
    const title = correct ? "答对了" : `正确答案 ${optionLetters[answer]}`;
    review.className = "question-review " + (correct ? "is-correct" : "is-incorrect");
    review.replaceChildren(el("strong", "", title), studyText(explanation));
    for (const [index, choice] of choices.entries()) {
      choice.classList.toggle("correct-choice", index === answer);
      choice.classList.toggle("incorrect-choice", index === selected && !correct);
    }
    if (includeLink && topicKey) review.append(reviewLink(topicKey));
    review.hidden = false;
    return correct;
  }

  function clearReview() {
    review.hidden = true;
    for (const choice of choices) choice.classList.remove("correct-choice", "incorrect-choice");
  }

  return { field, showReview, clearReview };
}

function buildTopic(entry) {
  const { module, topic, key } = entry;
  const card = el("details", "topic-card");
  card.id = "topic-" + key;
  const summary = el("summary");
  const badge = el("span", "topic-status");
  const type = el("span", "topic-tag", topic.type);
  summary.append(el("span", "topic-name", topic.title), type, badge);

  const body = el("div", "topic-body");
  const cue = el("div", "study-block cue");
  const mnemonic = mnemonicByTopic.get(key);
  if (mnemonic) {
    const heading = el("h4", "", mnemonic.title + " · ");
    const target = "#mnemonic-" + mnemonic.topics[0];
    const jump = link(target, mnemonic.cue, "cue-link");
    jump.addEventListener("click", () => { byId(target.slice(1)).open = true; });
    heading.append(jump);
    cue.append(heading);
  } else {
    cue.append(el("h4", "", "助记词"));
  }
  cue.append(studyText(topic.cue));
  const knowledge = el("details", "study-block knowledge-notes");
  knowledge.open = true;
  knowledge.append(el("summary", "", topic.formulas?.length ? "公式与例题" : "作答要点"));
  if (topic.formulas?.length) knowledge.append(formulaCards(topic.formulas));
  knowledge.append(explanationList(topic.points));
  body.append(cue, knowledge);

  const form = el("form", "topic-test");
  const question = buildQuestion(window.topicQuizzes[key], "answer");
  const feedback = el("p", "topic-feedback");
  feedback.setAttribute("role", "status");
  const submit = button("提交答案", "action-button", "submit");
  form.append(el("h4", "", "单点测试"), question.field, submit, feedback);
  form.addEventListener("change", () => {
    question.clearReview();
    feedback.textContent = "";
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const selected = Number(new FormData(form).get("answer"));
    if (!question.showReview(selected)) {
      feedback.textContent = "还未通过，可以重新作答。";
      return;
    }
    saveValue("topic:" + key, "passed");
    feedback.textContent = "已通过，知识点已标记为完成。";
    if (statusFilter.value === "todo") statusFilter.value = "";
    updateProgress();
    filterTopics();
    card.scrollIntoView({ block: "nearest" });
  });

  body.append(form);
  card.append(summary, body);
  topicRows.set(key, {
    entry, card, badge,
    haystack: [module.title, module.group, module.short, topic.title, topic.type, ...topic.points, topic.cue,
      mnemonic?.cue, mnemonic?.title,
      topic.formulas ? JSON.stringify(topic.formulas) : ""].join(" ").toLowerCase()
  });
  return card;
}

function buildModules() {
  const topicView = byId("topic-view");
  let group;
  let groupNav;
  for (const module of modules) {
    if (module.group !== group) {
      group = module.group;
      groupNav = el("div", "module-group");
      groupNav.append(el("h3", "", group));
      directory.append(groupNav);
    }

    const id = "module-" + module.id;
    const theme = module.group === "制造技术与系统" ? "advanced" : "base";
    const chapter = el("section", "chapter " + theme);
    chapter.id = id;
    const heading = el("h3", "", module.title);
    heading.id = id + "-heading";
    chapter.setAttribute("aria-labelledby", heading.id);
    const label = el("span", "chapter-count");
    const header = el("div", "chapter-head");
    header.append(heading, label);
    chapter.append(header);
    for (const entry of entries.filter((item) => item.module === module)) chapter.append(buildTopic(entry));
    topicView.append(chapter);

    const onMap = link("#" + id, undefined, "map-link " + theme);
    const mapValue = el("span", "map-value");
    onMap.append(el("span", "map-dot"), el("span", "map-name", module.short), mapValue);
    onMap.title = module.title;
    const onSidebar = link("#" + id, undefined, "module-link " + theme);
    const sideValue = el("span", "module-value");
    onSidebar.append(el("span", "map-dot"), el("span", "", module.title), sideValue);
    onMap.addEventListener("click", clearFilters);
    onSidebar.addEventListener("click", clearFilters);
    map.append(onMap);
    groupNav.append(onSidebar);
    moduleRows.set(module.id, { module, chapter, label, mapValue, sideValue });
  }
}

function updateProgress() {
  let total = 0;
  const counts = new Map(modules.map(({ id }) => [id, 0]));
  for (const [key, { entry, card, badge }] of topicRows) {
    const passed = topicPassed(key);
    badge.textContent = passed ? "已完成" : "未完成";
    card.classList.toggle("is-complete", passed);
    if (passed) {
      counts.set(entry.module.id, counts.get(entry.module.id) + 1);
      total += 1;
    }
  }
  const progress = byId("study-progress");
  progress.max = entries.length;
  progress.value = total;
  byId("progress-label").textContent = `${total} / ${entries.length} 已完成`;
  for (const [id, { module, label, mapValue, sideValue }] of moduleRows) {
    const count = counts.get(id);
    const ratio = `${count}/${module.topics.length}`;
    label.textContent = `${ratio} 完成`;
    mapValue.textContent = ratio;
    sideValue.textContent = ratio;
  }
}

function filterTopics() {
  const terms = search.value.toLowerCase().trim().split(/\s+/u).filter(Boolean);
  const status = statusFilter.value;
  const visibleModules = new Set();
  let visible = 0;
  for (const [key, { entry, card, haystack }] of topicRows) {
    const matchesStatus = !status || topicPassed(key) === (status === "done");
    card.hidden = !matchesStatus || !terms.every((term) => haystack.includes(term));
    if (!card.hidden) {
      visibleModules.add(entry.module.id);
      visible += 1;
    }
  }
  for (const [id, { chapter }] of moduleRows) chapter.hidden = !visibleModules.has(id);
  byId("filter-result").textContent = `显示 ${visible} 个知识点`;
  byId("no-results").hidden = visible > 0;
}

function clearFilters() {
  search.value = "";
  statusFilter.value = "";
  filterTopics();
}

function buildApplication([title, prompt, points, topics = []], index) {
  const card = el("details", "application");
  card.append(el("summary", "", `${index + 1}. ${title}`));
  const body = el("div", "application-body");
  const answer = el("details", "application-answer");
  answer.append(el("summary", "", "查看参考要点"), explanationList(points));
  if (topics.length) {
    const related = el("div", "related-topics");
    related.append(...topics.map(reviewLink));
    answer.append(related);
  }
  const cue = topics.map(key => mnemonicByTopic.get(key)?.cue).find(Boolean);
  body.append(studyText(cue ? cue + "　" + prompt : prompt), answer);
  card.append(body);
  return card;
}

function buildExam(exam) {
  const card = el("details", "exam-card");
  card.id = "exam-" + exam.id;
  const summary = el("summary", "exam-summary");
  const heading = el("span", "exam-title");
  const best = el("span", "exam-best");
  heading.append(el("strong", "", exam.title), el("span", "", exam.description));
  summary.append(heading, best);
  const body = el("div", "exam-body");
  const form = el("form", "exam-form");
  const result = el("p", "exam-result");
  result.setAttribute("role", "status");
  result.tabIndex = -1;
  result.hidden = true;

  const questions = exam.questions.map((question, index) => buildQuestion(question, "q" + index, index + 1));
  const actions = el("div", "exam-actions");
  const count = el("span", "exam-count", `已答 0/${questions.length}`);
  const submit = button("交卷并评分", "action-button", "submit");
  const retry = button("重新作答", "secondary-button");
  retry.hidden = true;
  actions.append(submit, retry, count);
  form.append(result, ...questions.map(({ field }) => field), actions);
  form.addEventListener("change", () => {
    count.textContent = `已答 ${[...new FormData(form)].length}/${questions.length}`;
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const answers = new FormData(form);
    let correctCount = 0;
    for (const [index, question] of questions.entries()) {
      if (question.showReview(Number(answers.get("q" + index)), true)) correctCount += 1;
      question.field.disabled = true;
    }
    const score = Math.round(100 * correctCount / questions.length);
    const oldBest = examBest(exam.id);
    if (score > oldBest || savedValue("exam:" + exam.id) === null) {
      saveValue("exam:" + exam.id, score);
    }
    updateExamBest(exam.id);
    result.textContent = `${score} / 100 分 · 答对 ${correctCount} / ${questions.length} 题`;
    result.hidden = false;
    submit.disabled = true;
    retry.hidden = false;
    result.focus();
  });
  retry.addEventListener("click", () => {
    form.reset();
    for (const question of questions) {
      question.field.disabled = false;
      question.clearReview();
    }
    count.textContent = `已答 0/${questions.length}`;
    result.hidden = true;
    submit.disabled = false;
    retry.hidden = true;
    form.querySelector("input").focus();
  });

  const applications = el("div", "applications");
  applications.append(el("h3", "", "综合应用题 · 自评"),
    ...exam.applications.map(buildApplication));
  body.append(form, applications);
  card.append(summary, body);
  examRows.set(exam.id, best);
  updateExamBest(exam.id);
  return card;
}

function updateExamBest(id) {
  const score = savedValue("exam:" + id);
  examRows.get(id).textContent = score === null ? "未交卷" : `最高 ${examBest(id)} 分`;
}

buildModules();
buildMnemonics();
byId("recall-list").append(...window.reviewEssays.map(({ title, hint, points, topics }, index) =>
  buildApplication([title, hint, points, topics], index)));
byId("knowledge-count").textContent = `${modules.length} 个模块 · ${entries.length} 个知识点`;
byId("exam-list").append(...exams.map(buildExam));
updateProgress();
filterTopics();

search.addEventListener("input", filterTopics);
statusFilter.addEventListener("change", filterTopics);
document.querySelector(".filters").addEventListener("submit", (event) => event.preventDefault());
window.addEventListener("storage", (event) => {
  if (!event.key || event.key.startsWith(storagePrefix)) {
    updateProgress();
    filterTopics();
    for (const { id } of exams) updateExamBest(id);
  }
});

const initialTopic = entries.find(({ key }) => location.hash === "#topic-" + key);
if (initialTopic) topicRows.get(initialTopic.key).card.open = true;
