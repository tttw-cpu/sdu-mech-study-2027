(() => {
  "use strict";
  const { items, help, vocabulary } = window.interviewQA;
  const words = { ...window.interviewIntroduction.vocabulary, ...vocabulary };
  const get = id => document.getElementById("qa-" + id);
  const section = document.getElementById("interview-qa");
  const player = get("audio");
  const picker = get("picker");
  const practice = get("practice");
  const keyOf = term => term.toLowerCase().replaceAll("’", "'");
  let selected;
  let playing;
  let speech;
  let index = 0;

  function stop() {
    player.pause();
    player.onerror = null;
    if (speech) {
      speech = null;
      speechSynthesis.cancel();
    }
    if (playing) {
      playing.textContent = playing.dataset.label;
      playing.setAttribute("aria-pressed", "false");
      playing = null;
    }
  }

  function play(button, file, text) {
    const repeat = button === playing;
    stop();
    if (repeat) return;
    document.dispatchEvent(new Event("qa:active"));
    get("error").hidden = true;
    playing = button;
    button.setAttribute("aria-pressed", "true");
    button.textContent = "停止";
    const rate = Number(get("rate").value);
    function fallback() {
      if (playing !== button || speech) return;
      player.onerror = null;
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        stop();
        get("error").hidden = false;
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text.replace(/TPMS/g, "T P M S"));
      speech = utterance;
      utterance.lang = "en-US";
      utterance.rate = rate;
      utterance.onend = utterance.onerror = event => {
        if (speech !== utterance) return;
        speech = null;
        stop();
        get("error").hidden = event.type !== "error";
      };
      speechSynthesis.speak(utterance);
    }
    player.onerror = fallback;
    const path = "qa-audio/" + file + ".mp3";
    if (player.getAttribute("src") !== path || player.error) player.src = path;
    else player.currentTime = 0;
    player.defaultPlaybackRate = player.playbackRate = rate;
    player.play().catch(error => {
      if (error.name !== "AbortError") fallback();
    });
  }
  player.addEventListener("ended", stop);
  get("rate").onchange = () => {
    player.defaultPlaybackRate = player.playbackRate = Number(get("rate").value);
  };
  function clear(restoreFocus = false) {
    if (playing === get("w-play")) stop();
    selected?.setAttribute("aria-pressed", "false");
    if (restoreFocus) selected?.focus({ preventScroll: true });
    selected = null;
    get("lookup").classList.remove("is-active");
    get("prompt").hidden = false;
    get("gloss").hidden = get("close").hidden = true;
  }

  function explain(word) {
    document.dispatchEvent(new Event("qa:active"));
    stop();
    clear();
    selected = word;
    word.setAttribute("aria-pressed", "true");
    get("prompt").hidden = true;
    get("gloss").hidden = get("close").hidden = false;
    get("lookup").classList.add("is-active");
    const term = word.textContent;
    get("term").textContent = term;
    get("meaning").textContent = words[keyOf(term)];
    get("context").textContent = document.getElementById(word.parentElement.id + "zh").textContent;
    get("lookup").scrollTop = 0;
  }

  function render(id, text, translation, key) {
    const target = get(id);
    target.replaceChildren();
    const start = key ? text.indexOf(key) : -1;
    let pos = 0;
    for (const match of text.matchAll(/[a-z]+(?:[’'-][a-z]+)*/gi)) {
      const word = document.createElement("button");
      word.type = "button";
      word.className = "intro-word";
      word.setAttribute("aria-pressed", "false");
      word.textContent = match[0];
      if (start >= 0 && match.index >= start && match.index < start + key.length) word.classList.add("qa-key");
      target.append(text.slice(pos, match.index), word);
      pos = match.index + match[0].length;
    }
    target.append(text.slice(pos));
    get(id + "zh").textContent = translation;
  }

  function reveal(show) {
    get("solution").hidden = !show;
    get("reveal").hidden = show;
    get("a-play").hidden = !show;
  }

  function change(next) {
    stop();
    clear();
    get("error").hidden = true;
    index = next;
    const item = items[index];
    picker.selectedIndex = index;
    get("number").textContent = "提问 " + (index + 1) + " / " + items.length;
    get("prev").disabled = index === 0;
    get("next").textContent = index === items.length - 1 ? "回到首题" : "下一题";
    render("q", item.q, item.qzh);
    render("a", item.a, item.azh, item.key);
    reveal(!practice.checked);
  }
  document.addEventListener("intro:active", () => { stop(); clear(); });
  section.addEventListener("keydown", event => {
    if (event.key === "Escape") { stop(); clear(true); }
  });
  get("material").onclick = event => {
    const word = event.target.closest(".intro-word");
    if (word) explain(word);
  };
  get("close").onclick = () => clear(true);
  for (const button of section.querySelectorAll(".qa-play")) {
    button.dataset.label = button.textContent;
    button.setAttribute("aria-pressed", "false");
  }
  get("w-play").onclick = event => {
    if (!selected) return;
    const term = selected.textContent;
    play(event.currentTarget, "w-" + keyOf(term).replaceAll("'", "_"), term);
  };
  for (const type of ["q", "a", "help"]) {
    get(type + "-play").onclick = event => {
      clear();
      play(event.currentTarget, type === "help" ? type : type + (index + 1), get(type).textContent);
    };
  }
  get("zh").onchange = () => section.classList.toggle("qa-no-zh", !get("zh").checked);
  get("zh").onchange();
  practice.onchange = () => { stop(); clear(); reveal(!practice.checked); };
  get("reveal").onclick = () => { reveal(true); get("a-play").focus({ preventScroll: true }); };
  get("prev").onclick = () => change(index - 1);
  get("next").onclick = () => change((index + 1) % items.length);
  items.forEach((item, i) => picker.add(new Option((i + 1) + ". " + item.title, i)));
  picker.onchange = () => change(picker.selectedIndex);
  render("help", help.text, help.zh);
  change(0);
})();
