(() => {
  "use strict";

  const { paragraphs, vocabulary } = window.interviewIntroduction;
  const section = document.querySelector("#interview-intro");
  const get = (id) => document.getElementById(id);
  const clickable = get("intro-clickable");
  const fullText = get("intro-full");
  const lookup = get("intro-lookup");
  const gloss = get("intro-gloss");
  const close = get("intro-close-gloss");
  const prompt = get("intro-prompt");
  const wordMode = get("intro-word-mode");
  const fullMode = get("intro-full-mode");
  const showChinese = get("intro-show-zh");
  const audio = get("intro-audio");
  const wordAudio = get("intro-word-audio");
  const speakWord = get("intro-speak-word");
  const wordAudioError = get("intro-word-audio-error");
  const rate = get("intro-rate");
  const layout = section.querySelector(".intro-layout");
  const wordPattern = /[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu;
  const wordContexts = new WeakMap();
  const wordKey = (text) => text.toLowerCase().replaceAll("’", "'");
  let selectedWord;
  let wordRecordings;
  let wordRecordingsLoading = false;

  function appendSentence(paragraph, sentence) {
    let position = 0;
    for (const match of sentence.text.matchAll(wordPattern)) {
      paragraph.append(sentence.text.slice(position, match.index));
      const word = document.createElement("button");
      word.type = "button";
      word.className = "intro-word";
      word.textContent = match[0];
      word.setAttribute("aria-pressed", "false");
      wordContexts.set(word, { sentence, index: match.index });
      paragraph.append(word);
      position = match.index + match[0].length;
    }
    paragraph.append(sentence.text.slice(position));
  }

  function renderParagraph(sentences, interactive) {
    const block = document.createElement("div");
    block.className = "intro-paragraph";
    const english = document.createElement("p");
    english.className = "intro-english";
    english.lang = "en";
    for (const [index, sentence] of sentences.entries()) {
      if (index > 0) english.append(" ");
      if (interactive) appendSentence(english, sentence);
      else english.append(sentence.text);
    }
    const chinese = document.createElement("p");
    chinese.className = "intro-chinese";
    chinese.textContent = sentences.map(({ chinese }) => chinese).join("");
    chinese.hidden = true;
    block.append(english, chinese);
    return block;
  }

  function clearGloss(restoreFocus = false) {
    stopWordAudio();
    if (selectedWord) {
      selectedWord.setAttribute("aria-pressed", "false");
      if (restoreFocus) selectedWord.focus({ preventScroll: true });
    }
    selectedWord = undefined;
    lookup.classList.remove("is-active");
    gloss.hidden = true;
    close.hidden = true;
    prompt.hidden = false;
  }

  function explainWord(word) {
    stopWordAudio();
    const { sentence, index } = wordContexts.get(word);
    const term = wordKey(word.textContent);
    selectedWord?.setAttribute("aria-pressed", "false");
    selectedWord = word;
    word.setAttribute("aria-pressed", "true");
    get("intro-selected-word").textContent = word.textContent;
    updateWordAudioButton();
    get("intro-word-meaning").textContent = sentence.meanings?.[term] ?? vocabulary[term] ?? "见下方整句翻译。";
    const phrase = sentence.phrases.find(([text]) => {
      const start = sentence.text.indexOf(text);
      return start !== -1 && index >= start && index < start + text.length;
    });
    get("intro-phrase").hidden = !phrase;
    if (phrase) {
      get("intro-phrase-text").textContent = phrase[0];
      get("intro-phrase-meaning").textContent = phrase[1];
    }
    get("intro-sentence").textContent = sentence.text;
    get("intro-sentence-zh").textContent = sentence.chinese;
    lookup.classList.add("is-active");
    prompt.hidden = true;
    close.hidden = false;
    gloss.hidden = false;
    loadWordRecordings();
  }

  function updateWordAudioButton() {
    const label = wordRecordingsLoading ? "加载发音…" : "朗读单词";
    speakWord.textContent = label;
    speakWord.disabled = wordRecordingsLoading;
    speakWord.setAttribute("aria-label", selectedWord ? label + " " + selectedWord.textContent : label);
  }

  async function loadWordRecordings() {
    if (wordRecordings || wordRecordingsLoading) return;
    audio.preload = "metadata";
    wordRecordingsLoading = true;
    wordAudioError.hidden = true;
    updateWordAudioButton();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 18000);
    try {
      const response = await fetch("intro-word-audio.json?v=4", { signal: controller.signal });
      if (!response.ok) throw new Error("Could not load word recordings");
      wordRecordings = await response.json();
    } catch {
      wordAudioError.hidden = !selectedWord;
    } finally {
      clearTimeout(timeout);
      audio.preload = "auto";
      wordRecordingsLoading = false;
      updateWordAudioButton();
    }
  }

  function stopWordAudio() {
    wordAudio.pause();
    wordAudioError.hidden = true;
  }

  function pronounceWord() {
    if (!selectedWord) return;
    if (!wordRecordings) {
      loadWordRecordings();
      return;
    }
    const word = selectedWord;
    const clip = wordRecordings[wordKey(word.textContent)];
    if (typeof clip !== "string") {
      wordAudioError.hidden = false;
      return;
    }
    const url = "data:audio/mpeg;base64," + clip;
    audio.pause();
    stopWordAudio();
    if (wordAudio.src !== url) wordAudio.src = url;
    else wordAudio.currentTime = 0;
    wordAudio.play().catch((error) => {
      if (error.name !== "AbortError" && selectedWord === word) wordAudioError.hidden = false;
    });
  }

  function setReadingMode(interactive) {
    wordMode.setAttribute("aria-pressed", String(interactive));
    fullMode.setAttribute("aria-pressed", String(!interactive));
    clickable.hidden = !interactive;
    fullText.hidden = interactive;
    lookup.hidden = !interactive;
    layout.classList.toggle("is-reading-full", !interactive);
    if (!interactive) clearGloss();
  }

  for (const sentences of paragraphs) {
    clickable.append(renderParagraph(sentences, true));
    fullText.append(renderParagraph(sentences, false));
  }

  clickable.addEventListener("click", (event) => {
    const word = event.target.closest(".intro-word");
    if (word) explainWord(word);
  });
  close.addEventListener("click", () => clearGloss(true));
  speakWord.addEventListener("click", pronounceWord);
  audio.addEventListener("play", stopWordAudio);
  section.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && selectedWord) clearGloss(true);
  });
  wordMode.addEventListener("click", () => setReadingMode(true));
  fullMode.addEventListener("click", () => setReadingMode(false));
  showChinese.addEventListener("change", () => {
    for (const translation of section.querySelectorAll(".intro-chinese")) {
      translation.hidden = !showChinese.checked;
    }
  });
  rate.addEventListener("change", () => {
    audio.defaultPlaybackRate = Number(rate.value);
    audio.playbackRate = Number(rate.value);
  });
  audio.addEventListener("error", () => {
    get("intro-audio-error").hidden = false;
  }, true);

  if (location.hash === "#interview-intro") {
    loadWordRecordings();
  } else if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        loadWordRecordings();
      }
    }, { rootMargin: "550px 0px" });
    observer.observe(section);
  }
})();
