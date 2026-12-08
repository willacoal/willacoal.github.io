/* 页面逻辑。改文字请编辑 data.js，不必改这个文件。 */
(function () {
  "use strict";

  var DATA = window.WC_DATA;
  if (!DATA) return;

  var KEY = "willaCoal.littleLight.v1";
  var MAX_LANTERNS = 6;

  var state = load();
  var session = freshSession();
  var flowToken = 0;
  var locked = session.phase === "settled";
  var artOk = {};
  var bubbleTimer = 0;
  var toastTimer = 0;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var card = document.getElementById("card");
  var titleText = document.getElementById("titleText");
  var langBtn = document.getElementById("langBtn");
  var tagline = document.getElementById("tagline");
  var cardTitle = document.getElementById("cardTitle");
  var soundBtn = document.getElementById("soundBtn");
  var periodEl = document.getElementById("period");
  var coalBtn = document.getElementById("coalBtn");
  var coalImg = document.getElementById("coalImg");
  var coalSvg = document.getElementById("coalSvg");
  var bubble = document.getElementById("bubble");
  var lineEl = document.getElementById("line");
  var moodChip = document.getElementById("moodChip");
  var moodsEl = document.getElementById("moods");
  var forestLabel = document.getElementById("forestLabel");
  var forestCount = document.getElementById("forestCount");
  var forestScene = document.getElementById("forestScene");
  var toast = document.getElementById("toast");
  var brand = document.getElementById("brand");
  var meowAudio = null;

  function $(id) { return document.getElementById(id); }

  function defaultState() {
    return { lanterns: 0, lastCheckIn: null, history: [], lang: "zh", sound: false };
  }

  function load() {
    var base = defaultState();
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "");
      if (!raw || typeof raw !== "object") return base;
      var n = Math.floor(Number(raw.lanterns));
      base.lanterns = isFinite(n) && n > 0 ? n : 0;
      base.lastCheckIn = typeof raw.lastCheckIn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastCheckIn)
        ? raw.lastCheckIn
        : null;
      base.history = Array.isArray(raw.history)
        ? raw.history.filter(function (item) {
          return item && typeof item.date === "string" && typeof item.mood === "string";
        })
        : [];
      base.lang = raw.lang === "en" ? "en" : "zh";
      base.sound = raw.sound === true;
    } catch (err) {
      return base;
    }
    return base;
  }

  function save() {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function todayKey(date) {
    var d = date || new Date();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }

  function periodOf(date) {
    var h = (date || new Date()).getHours();
    if (h >= 5 && h < 12) return "morning";
    if (h >= 12 && h < 18) return "afternoon";
    return "night";
  }

  function freshSession() {
    return {
      phase: state.lastCheckIn === todayKey() ? "settled" : "greeting",
      moodId: null,
      replyIndex: 0
    };
  }

  function ui() { return DATA.ui[state.lang]; }

  function moodById(id) {
    for (var i = 0; i < DATA.moods.length; i++) {
      if (DATA.moods[i].id === id) return DATA.moods[i];
    }
    return DATA.moods[0];
  }

  function pickIndex(len, salt) {
    var key = todayKey() + ":" + salt;
    var n = 2166136261;
    for (var i = 0; i < key.length; i++) {
      n ^= key.charCodeAt(i);
      n = Math.imul(n, 16777619);
    }
    return (n >>> 0) % len;
  }

  function currentPose() {
    if (session.phase === "replying" || session.phase === "lit") {
      return moodById(session.moodId).pose;
    }
    if (session.phase === "settled") {
      return periodOf() === "night" ? "sleep" : "curious";
    }
    return periodOf() === "morning" ? "curious" : "hello";
  }

  function currentLine() {
    var lang = state.lang;
    if (session.phase === "greeting") {
      var hello = DATA.greetings[periodOf()][lang];
      return hello[pickIndex(hello.length, periodOf())];
    }
    if (session.phase === "replying" || session.phase === "lit") {
      var mood = moodById(session.moodId);
      var replies = mood.replies[lang];
      return replies[session.replyIndex % replies.length];
    }
    var rest = DATA.already[lang];
    return rest[pickIndex(rest.length, "rest")];
  }

  function shownLanterns() {
    if (session.phase === "replying") return Math.max(0, state.lanterns - 1);
    return state.lanterns;
  }

  function showWaiting() {
    return session.phase === "greeting" || session.phase === "replying";
  }

  function delay(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function faceSVG(id) {
    var faces = {
      joyful:
        '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#f6d7a1"/>' +
        '<path d="M18 30 Q24 22 30 30" fill="none" stroke="#3d2e24" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M34 30 Q40 22 46 30" fill="none" stroke="#3d2e24" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M22 40 Q32 50 42 40" fill="none" stroke="#3d2e24" stroke-width="2.4" stroke-linecap="round"/>' +
        '<ellipse cx="16" cy="36" rx="4" ry="2.4" fill="#e7a0a4" opacity=".7"/>' +
        '<ellipse cx="48" cy="36" rx="4" ry="2.4" fill="#e7a0a4" opacity=".7"/></svg>',
      happy:
        '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#f4e3c6"/>' +
        '<circle cx="24" cy="30" r="3.2" fill="#3d2e24"/><circle cx="40" cy="30" r="3.2" fill="#3d2e24"/>' +
        '<path d="M24 42 Q32 48 40 42" fill="none" stroke="#3d2e24" stroke-width="2.3" stroke-linecap="round"/></svg>',
      calm:
        '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#d5e4d2"/>' +
        '<ellipse cx="24" cy="31" rx="4.5" ry="3" fill="#2a4636"/><ellipse cx="40" cy="31" rx="4.5" ry="3" fill="#2a4636"/>' +
        '<path d="M26 42 Q32 46 38 42" fill="none" stroke="#2a4636" stroke-width="2.2" stroke-linecap="round"/></svg>',
      tired:
        '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#d5dce8"/>' +
        '<path d="M18 30 Q24 27 30 30" fill="none" stroke="#3d4a60" stroke-width="2.3" stroke-linecap="round"/>' +
        '<path d="M34 30 Q40 27 46 30" fill="none" stroke="#3d4a60" stroke-width="2.3" stroke-linecap="round"/>' +
        '<path d="M27 43 H37" stroke="#3d4a60" stroke-width="2.2" stroke-linecap="round"/></svg>',
      sad:
        '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#d5dee8"/>' +
        '<circle cx="24" cy="32" r="3" fill="#3d4e62"/><circle cx="40" cy="32" r="3" fill="#3d4e62"/>' +
        '<path d="M24 26 Q28 23 32 26" fill="none" stroke="#3d4e62" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M32 26 Q38 23 44 26" fill="none" stroke="#3d4e62" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M25 46 Q32 40 39 46" fill="none" stroke="#3d4e62" stroke-width="2.2" stroke-linecap="round"/></svg>'
    };
    return faces[id] || faces.calm;
  }

  function lanternSVG(on) {
    var glass = on ? "#ffe7b0" : "#2c2824";
    var core = on ? "#fff8dc" : "#16130f";
    var bar = on ? "#fff1cc" : "#8a7048";
    return (
      '<svg viewBox="0 0 64 88" aria-hidden="true">' +
      '<path d="M32 1.5 v7" stroke="#e7cb90" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="22" y="7" width="20" height="7" rx="2" fill="#f3d7a4" stroke="#a67c3a" stroke-width="1.5"/>' +
      '<path d="M12 17 h40 l7 11 v22 l-11 20 H16 L5 50 V28 z" fill="' + glass + '" stroke="#e0c07a" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M18 28 h28 M16 42 h32 M18 56 h28" stroke="' + bar + '" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/>' +
      '<path d="M32 17 v53" stroke="' + bar + '" stroke-width="1.6" opacity="0.75"/>' +
      '<circle cx="32" cy="42" r="' + (on ? "8" : "4.2") + '" fill="' + core + '"/>' +
      '<rect x="22" y="70" width="20" height="6" rx="2" fill="#e6c78a" stroke="#a67c3a" stroke-width="1.2"/>' +
      "</svg>"
    );
  }

  function buildMoods() {
    var html = "";
    DATA.moods.forEach(function (mood, index) {
      html +=
        '<button type="button" class="mood" data-mood="' + mood.id + '" aria-pressed="false">' +
          '<span class="mood-art">' +
            '<img alt="" hidden data-art="' + mood.art + '">' +
            faceSVG(mood.id) +
          "</span>" +
          '<span class="mood-label"></span>' +
        "</button>";
    });
    moodsEl.innerHTML = html;
    var imgs = moodsEl.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) watchArt(imgs[i]);
  }

  function watchArt(img) {
    var url = img.getAttribute("data-art");
    if (!url || artOk[url] === false) return;
    if (artOk[url] === true) {
      img.src = url;
      img.hidden = false;
      if (img.nextElementSibling) img.nextElementSibling.hidden = true;
      return;
    }
    img.addEventListener("load", function () {
      artOk[url] = true;
      img.hidden = false;
      if (img.nextElementSibling) img.nextElementSibling.hidden = true;
    });
    img.addEventListener("error", function () {
      artOk[url] = false;
      img.removeAttribute("src");
      img.hidden = true;
    });
    img.src = url;
  }

  function paintCoal(pose) {
    coalSvg.setAttribute("data-pose", pose);
    var url = DATA.art.coal[pose];
    if (artOk[url] === true) {
      coalImg.src = url;
      coalImg.hidden = false;
      coalSvg.hidden = true;
      return;
    }
    coalImg.hidden = true;
    coalSvg.hidden = false;
    if (artOk[url] === false || artOk[url] === "pending") return;
    artOk[url] = "pending";
    var probe = new Image();
    probe.onload = function () {
      artOk[url] = true;
      if (DATA.art.coal[coalSvg.getAttribute("data-pose")] !== url) return;
      coalImg.src = url;
      coalImg.hidden = false;
      coalSvg.hidden = true;
    };
    probe.onerror = function () { artOk[url] = false; };
    probe.src = url;
  }

  function renderForest() {
    var shown = shownLanterns();
    var waiting = showWaiting();
    var litIcons = Math.min(shown, waiting ? MAX_LANTERNS - 1 : MAX_LANTERNS);
    if (shown === 0 && !waiting) litIcons = 0;
    var html =
      '<span class="ftree f1"></span><span class="ftree f2"></span><span class="ftree f3"></span>';
    for (var i = 0; i < litIcons; i++) html += lanternMarkup(true, false);
    if (waiting) html += lanternMarkup(false, true);
    forestScene.innerHTML = html;
    forestCount.textContent = ui().litCount.replace("{n}", String(shown));
    if (session.phase === "lit") {
      var ons = forestScene.querySelectorAll(".lantern.on");
      if (ons.length) ons[ons.length - 1].classList.add("just-on");
    }
    var imgs = forestScene.querySelectorAll("img");
    for (var j = 0; j < imgs.length; j++) {
      if (!imgs[j].getAttribute("src")) watchArt(imgs[j]);
    }
  }

  function lanternMarkup(on, waiting) {
    var url = on ? DATA.art.lanternOn : DATA.art.lanternOff;
    var cls = "lantern " + (on ? "on" : "off") + (waiting ? " wait" : "");
    var img = "";
    var fallbackHidden = "";
    if (artOk[url] !== false) {
      var imgHidden = artOk[url] === true ? "" : " hidden";
      fallbackHidden = artOk[url] === true ? " hidden" : "";
      img = '<img alt="" data-art="' + url + '"' + imgHidden + (artOk[url] === true ? ' src="' + url + '"' : "") + ">";
    }
    return (
      '<span class="' + cls + '">' +
        img +
        '<span class="lantern-fallback"' + fallbackHidden + ">" + lanternSVG(on) + "</span>" +
      "</span>"
    );
  }

  function render() {
    var copy = ui();
    var pose = currentPose();
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    document.title = DATA.title;
    titleText.textContent = DATA.title;
    tagline.textContent = copy.tagline;
    cardTitle.textContent = DATA.cardName;
    langBtn.textContent = copy.langToggle;
    langBtn.setAttribute("aria-label", copy.langToggleAria);
    periodEl.textContent = copy["period" + periodOf().charAt(0).toUpperCase() + periodOf().slice(1)];
    coalBtn.setAttribute("aria-label", copy.coalAria);
    soundBtn.setAttribute("aria-label", state.sound ? copy.mute : copy.unmute);
    soundBtn.setAttribute("aria-pressed", state.sound ? "true" : "false");
    $("soundOn").hidden = !state.sound;
    $("soundOff").hidden = state.sound;
    forestLabel.textContent = copy.forest;
    lineEl.textContent = currentLine();
    moodsEl.setAttribute("aria-label", copy.moodsAria);

    card.className = "card is-" + session.phase;
    if (session.phase === "settled") {
      card.classList.add(periodOf() === "night" ? "is-sleeping" : "is-playing");
    }

    paintCoal(pose);

    var buttons = moodsEl.querySelectorAll(".mood");
    var choosing = session.phase === "greeting";
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var mood = moodById(btn.getAttribute("data-mood"));
      btn.querySelector(".mood-label").textContent = mood.label[state.lang];
      var pressed = session.moodId === mood.id && (session.phase === "replying" || session.phase === "lit");
      btn.setAttribute("aria-pressed", pressed ? "true" : "false");
      btn.disabled = !choosing;
    }

    var today = null;
    for (var h = state.history.length - 1; h >= 0; h--) {
      if (state.history[h].date === todayKey()) { today = state.history[h]; break; }
    }
    if (session.phase === "settled" && today) {
      moodChip.hidden = false;
      moodChip.textContent = copy.todayMood.replace("{mood}", moodById(today.mood).label[state.lang]);
    } else {
      moodChip.hidden = true;
      moodChip.textContent = "";
    }

    renderForest();
  }

  function fly(from, to) {
    return new Promise(function (resolve) {
      var dot = document.createElement("span");
      dot.className = "spark";
      dot.setAttribute("aria-hidden", "true");
      var x0 = from.left + from.width / 2;
      var y0 = from.top + from.height / 2;
      var x1 = to.left + to.width / 2;
      var y1 = to.top + to.height / 2;
      var dx = x1 - x0;
      var dy = y1 - y0;
      dot.style.left = x0 + "px";
      dot.style.top = y0 + "px";
      document.body.appendChild(dot);
      var anim = dot.animate([
        { transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
        { transform: "translate(calc(-50% + " + (dx * 0.46) + "px), calc(-50% + " + (dy * 0.46 - 34) + "px)) scale(1.15)", opacity: 1, offset: 0.45 },
        { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) scale(0.4)", opacity: 0.15 }
      ], { duration: 720, easing: "cubic-bezier(.3,.1,.3,1)", fill: "forwards" });
      var done = function () { dot.remove(); resolve(); };
      anim.onfinish = done;
      anim.oncancel = done;
    });
  }

  function chooseMood(mood, btn) {
    if (locked || state.lastCheckIn === todayKey()) return;
    locked = true;
    var token = ++flowToken;
    var n = Math.min(mood.replies.zh.length, mood.replies.en.length);
    session.phase = "replying";
    session.moodId = mood.id;
    session.replyIndex = Math.floor(Math.random() * n);
    state.lanterns += 1;
    state.lastCheckIn = todayKey();
    state.history.push({ date: state.lastCheckIn, mood: mood.id });
    save();
    render();

    var fromNow = btn.getBoundingClientRect();
    var target = forestScene.querySelector(".lantern.wait");
    var to = target ? target.getBoundingClientRect() : null;

    if (reduceMotion || !to) {
      session.phase = "settled";
      render();
      return;
    }

    delay(480).then(function () {
      if (token !== flowToken) return "stop";
      return fly(fromNow, to);
    }).then(function (flag) {
      if (flag === "stop" || token !== flowToken) return "stop";
      session.phase = "lit";
      render();
      return delay(1100);
    }).then(function (flag) {
      if (flag === "stop" || token !== flowToken) return;
      session.phase = "settled";
      render();
    });
  }

  function showBubble(text) {
    bubble.textContent = text;
    bubble.classList.add("show");
    bubble.setAttribute("aria-hidden", "false");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () {
      bubble.classList.remove("show");
      bubble.setAttribute("aria-hidden", "true");
    }, 1600);
  }

  function playMeow() {
    if (!state.sound) return;
    if (!meowAudio) {
      meowAudio = new Audio(DATA.art.meow);
      meowAudio.preload = "auto";
    }
    meowAudio.currentTime = 0;
    var pending = meowAudio.play();
    if (pending && pending.catch) pending.catch(function () {});
  }

  function pet() {
    var list = DATA.pet[state.lang];
    var reaction = list[Math.floor(Math.random() * list.length)];
    coalBtn.classList.remove("is-squint", "is-flick", "is-hop");
    void coalBtn.offsetWidth;
    if (reaction.kind === "squint") coalBtn.classList.add("is-squint");
    else if (reaction.kind === "tail") coalBtn.classList.add("is-flick");
    else coalBtn.classList.add("is-hop");
    showBubble(reaction.text);
    playMeow();
    setTimeout(function () {
      coalBtn.classList.remove("is-squint", "is-flick", "is-hop");
    }, 900);
  }

  function showToast(text) {
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 2400);
  }

  function resetDemo() {
    flowToken += 1;
    locked = false;
    state.lanterns = 0;
    state.lastCheckIn = null;
    state.history = [];
    session = freshSession();
    coalBtn.classList.remove("is-squint", "is-flick", "is-hop");
    bubble.classList.remove("show");
    save();
    render();
    showToast(ui().resetToast);
  }

  function bind() {
    moodsEl.addEventListener("click", function (event) {
      var btn = event.target.closest(".mood");
      if (!btn || btn.disabled) return;
      chooseMood(moodById(btn.getAttribute("data-mood")), btn);
    });

    coalBtn.addEventListener("click", function () { pet(); });

    langBtn.addEventListener("click", function () {
      state.lang = state.lang === "zh" ? "en" : "zh";
      save();
      render();
    });

    soundBtn.addEventListener("click", function () {
      state.sound = !state.sound;
      save();
      render();
    });

    var pressTimer = 0;
    var startX = 0;
    var startY = 0;
    function cancelPress() {
      if (pressTimer) clearTimeout(pressTimer);
      pressTimer = 0;
    }
    brand.addEventListener("pointerdown", function (event) {
      startX = event.clientX;
      startY = event.clientY;
      cancelPress();
      pressTimer = setTimeout(function () {
        pressTimer = 0;
        resetDemo();
      }, 700);
    });
    brand.addEventListener("pointermove", function (event) {
      if (!pressTimer) return;
      if (Math.hypot(event.clientX - startX, event.clientY - startY) > 12) cancelPress();
    });
    brand.addEventListener("pointerup", cancelPress);
    brand.addEventListener("pointerleave", cancelPress);
    brand.addEventListener("pointercancel", cancelPress);
    brand.addEventListener("contextmenu", function (event) { event.preventDefault(); });
  }

  var params = new URLSearchParams(location.search);
  var demo = params.get("demo") === "1";
  if (demo) {
    state.lanterns = 0;
    state.lastCheckIn = null;
    state.history = [];
    save();
    session = freshSession();
    locked = false;
  }

  buildMoods();
  bind();
  render();
  if (demo) showToast(ui().resetToast);
})();
