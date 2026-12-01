"use strict";

(() => {
  const wrapper = document.querySelector(".experience");
  const input = document.querySelector("#initials");
  const hint = document.querySelector("#entry-hint");
  const status = document.querySelector("[role=status]");
  const form = document.querySelector("form");
  const formButton = form.querySelector("button");
  const ready = document.querySelector(".step-ready");
  const reveal = document.querySelector(".step-revealed");
  const revealTitle = document.querySelector("#reveal-heading");
  const openButton = document.querySelector(".open-gift");
  const hotspot = document.querySelector(".gift-hotspot");
  const stage = document.querySelector(".stage");
  const toggle = document.querySelector(".motion-toggle");
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  const scene = ChristmasScene.Scene(document.querySelector("canvas"), hotspot);
  const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(undefined, {granularity: "grapheme"}) : null;
  let phase = "entry";
  let style;
  let paused = motionPreference.matches;
  let timer;
  let finishTransition;

  function phaseIs(next) {
    phase = next;
    wrapper.dataset.step = next;
    scene.setPhase(next);
  }

  function setMotion(value) {
    paused = value;
    toggle.setAttribute("aria-pressed", String(paused));
    toggle.textContent = paused ? "播放动效" : "暂停动效";
    scene.setPaused(paused);
    if (paused && finishTransition) finishTransition();
  }

  function afterMotion(duration, done) {
    finishTransition = () => {
      clearTimeout(timer);
      finishTransition = undefined;
      done();
    };
    if (paused) finishTransition();
    else timer = setTimeout(finishTransition, duration);
  }

  function clearHint() {
    input.removeAttribute("aria-invalid");
    hint.textContent = "1–8 个字母、数字或汉字";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (phase !== "entry") return;
    const initials = input.value.trim().normalize("NFKC").toUpperCase();
    const symbols = segmenter
      ? Array.from(segmenter.segment(initials), ({segment}) => segment)
      : initials.match(/[\p{L}\p{N}]\p{M}*/gu) || [];
    if (symbols.length < 1 || symbols.length > 8 || !/^(?:[\p{L}\p{N}]\p{M}*)+$/u.test(initials)) {
      input.setAttribute("aria-invalid", "true");
      hint.textContent = "请输入 1–8 个字母、数字或汉字，例如 WX。";
      input.focus();
      return;
    }
    clearHint();
    style = scene.gift(initials, symbols);
    for (const name of document.querySelectorAll(".recipient")) name.textContent = initials;
    formButton.disabled = true;
    input.readOnly = true;
    status.textContent = "正在把字卡放进圣诞袜。";
    phaseIs("posting");
    afterMotion(1260, () => {
      document.querySelector(".step-entry").hidden = true;
      ready.hidden = false;
      hotspot.hidden = false;
      status.textContent = "";
      phaseIs("ready");
      document.querySelector("#ready-heading").focus({preventScroll: true});
    });
  });

  function openGift() {
    if (phase !== "ready" && phase !== "revealed") return;
    if (phase === "revealed") {
      reveal.hidden = true;
      ready.hidden = false;
      stage.setAttribute("aria-label", "圣诞礼物场景");
      document.querySelector("#ready-heading").focus({preventScroll: true});
    }
    hotspot.hidden = true;
    openButton.disabled = true;
    status.textContent = "礼盒打开了，专属圣诞树正在亮起。";
    phaseIs("opening");
    afterMotion(2420, () => {
      ready.hidden = true;
      revealTitle.textContent = style.name;
      stage.setAttribute("aria-label", document.querySelector(".signature .recipient").textContent + " 组成的圣诞树 · " + style.name);
      document.querySelector(".reveal-caption").textContent = style.caption;
      wrapper.style.setProperty("--accent", style.light);
      reveal.hidden = false;
      status.textContent = "";
      phaseIs("revealed");
      revealTitle.focus({preventScroll: true});
    });
  }

  function reset() {
    if (phase !== "ready" && phase !== "revealed") return;
    ready.hidden = true;
    reveal.hidden = true;
    hotspot.hidden = true;
    formButton.disabled = false;
    openButton.disabled = false;
    input.readOnly = false;
    wrapper.style.removeProperty("--accent");
    stage.setAttribute("aria-label", "圣诞礼物场景");
    document.querySelector(".step-entry").hidden = false;
    phaseIs("entry");
    input.focus({preventScroll: true});
    input.select();
  }

  input.addEventListener("input", clearHint);
  openButton.addEventListener("click", openGift);
  hotspot.addEventListener("click", openGift);
  document.querySelector(".replay").addEventListener("click", openGift);
  document.querySelectorAll(".reset").forEach((button) => button.addEventListener("click", reset));
  toggle.addEventListener("click", () => setMotion(!paused));
  motionPreference.addEventListener("change", (event) => setMotion(event.matches));
  setMotion(paused);
})();
