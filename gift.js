"use strict";

(() => {
  const packedName = document.documentElement.dataset.gift;
  // Snapshot the clean, self-contained page before initializing the canvas or form.
  const giftTemplate = packedName === undefined ? document.documentElement.cloneNode(true) : null;
  let currentInitials = "";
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
  const leaveView = document.querySelector(".leave-view");
  const expandView = document.querySelector(".expand-view");
  const viewActions = document.querySelector(".view-actions");
  let immersive = false;
  let nativeView = false;
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  const scene = ChristmasScene.Scene(stage.querySelector(".stage-art"), stage.querySelector(".stage-sky"), hotspot);
  const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(undefined, {granularity: "grapheme"}) : null;
  let phase = "entry";
  let style;
  let paused = motionPreference.matches;
  let timer;
  let finishTransition;

  function syncView() {
    wrapper.classList.toggle("immersive", immersive);
    document.documentElement.classList.toggle("view-open", immersive);
    leaveView.hidden = !immersive;
    viewActions.hidden = !(immersive && phase === "revealed");
    document.querySelector(".panel").inert = immersive;
  }

  function enterView() {
    if (immersive) return;
    immersive = true;
    syncView();
    leaveView.focus({preventScroll: true});
    if (document.fullscreenEnabled && !document.fullscreenElement) {
      // Embedded browsers may only support the viewport-filling layout.
      wrapper.requestFullscreen().catch(() => {});
    }
  }

  function leaveImmersive() {
    if (!immersive) return;
    immersive = false;
    syncView();
    if (document.fullscreenElement === wrapper) document.exitFullscreen().catch(() => {});
    if (phase === "revealed") expandView.focus({preventScroll: true});
    else document.querySelector("#ready-heading").focus({preventScroll: true});
  }

  document.addEventListener("fullscreenchange", () => {
    const wasNative = nativeView;
    nativeView = document.fullscreenElement === wrapper;
    if (nativeView && !immersive) document.exitFullscreen().catch(() => {});
    if (wasNative && !nativeView) leaveImmersive();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && immersive) leaveImmersive();
  });
  leaveView.addEventListener("click", leaveImmersive);
  expandView.addEventListener("click", enterView);
  document.querySelector(".view-replay").addEventListener("click", openGift);
  document.querySelector(".view-reset").addEventListener("click", reset);

  function phaseIs(next) {
    phase = next;
    wrapper.dataset.step = next;
    syncView();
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

  function parseName(value) {
    const initials = value.trim().normalize("NFKC").toUpperCase();
    const symbols = segmenter
      ? Array.from(segmenter.segment(initials), ({segment}) => segment)
      : initials.match(/[\p{L}\p{N}]\p{M}*/gu) || [];
    if (symbols.length < 1 || symbols.length > 8 || !/^(?:[\p{L}\p{N}]\p{M}*)+$/u.test(initials)) return null;
    return {initials, symbols};
  }

  function prepareGift({initials, symbols}) {
    currentInitials = initials;
    style = scene.gift(initials, symbols);
    stage.style.setProperty("--name-length", String(symbols.length));
    for (const name of document.querySelectorAll(".recipient")) name.textContent = initials;
  }

  function showBox() {
    document.querySelector(".step-entry").hidden = true;
    ready.hidden = false;
    hotspot.hidden = false;
    status.textContent = "";
    phaseIs("ready");
    document.querySelector("#ready-heading").focus({preventScroll: true});
  }

  function downloadGift() {
    if (!giftTemplate || !currentInitials) return;
    giftTemplate.dataset.gift = currentInitials;
    giftTemplate.querySelector("title").textContent = "给 " + currentInitials + " 的圣诞礼物";
    const file = new Blob(["<!doctype html>\n", giftTemplate.outerHTML], {type: "text/html;charset=utf-8"});
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "给" + currentInitials + "的圣诞礼物.html";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    status.textContent = "礼物文件已准备好，可以转发给对方。";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (phase !== "entry") return;
    const recipient = parseName(input.value);
    if (!recipient) {
      input.setAttribute("aria-invalid", "true");
      hint.textContent = "请输入 1–8 个字母、数字或汉字，例如 WX。";
      input.focus();
      return;
    }
    clearHint();
    prepareGift(recipient);
    formButton.disabled = true;
    input.readOnly = true;
    status.textContent = "正在把字卡放进圣诞袜。";
    phaseIs("posting");
    afterMotion(1260, showBox);
  });

  function openGift() {
    if (phase !== "ready" && phase !== "revealed") return;
    if (phase === "revealed") {
      reveal.hidden = true;
      ready.hidden = false;
      stage.setAttribute("aria-label", "圣诞礼物场景");
      document.querySelector("#ready-heading").focus({preventScroll: true});
    }
    enterView();
    hotspot.hidden = true;
    openButton.disabled = true;
    status.textContent = "礼盒打开了，专属圣诞树正在亮起。";
    phaseIs("opening");
    afterMotion(3570, () => {
      ready.hidden = true;
      revealTitle.textContent = style.name;
      stage.setAttribute("aria-label", document.querySelector(".signature .recipient").textContent + " 组成的圣诞树 · " + style.name);
      document.querySelector(".reveal-caption").textContent = style.caption;
      wrapper.style.setProperty("--accent", style.light);
      reveal.hidden = false;
      status.textContent = "";
      phaseIs("revealed");
      if (immersive) leaveView.focus({preventScroll: true});
      else revealTitle.focus({preventScroll: true});
    });
  }

  function reset() {
    if (phase !== "ready" && phase !== "revealed") return;
    leaveImmersive();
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

  document.querySelectorAll(".download-gift").forEach(button => button.addEventListener("click", downloadGift));
  input.addEventListener("input", clearHint);
  openButton.addEventListener("click", openGift);
  hotspot.addEventListener("click", openGift);
  document.querySelector(".replay").addEventListener("click", openGift);
  document.querySelectorAll(".reset").forEach((button) => button.addEventListener("click", reset));
  toggle.addEventListener("click", () => setMotion(!paused));
  motionPreference.addEventListener("change", (event) => setMotion(event.matches));
  setMotion(paused);
  if (packedName !== undefined) {
    const recipient = parseName(packedName);
    if (recipient) {
      document.querySelector("#ready-heading span").textContent = "你有一份";
      document.querySelector("#ready-heading em").textContent = "圣诞礼物。";
      openButton.classList.replace("quiet", "primary");
      openButton.textContent = "拆开礼盒 ✦";
      prepareGift(recipient);
      showBox();
    } else {
      document.querySelector(".step-entry").hidden = true;
      hint.textContent = "";
      status.classList.remove("visually-hidden");
      status.textContent = "礼物文件里的名字不完整，请让送礼人重新下载一份。";
    }
  }
})();
