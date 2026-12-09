/* 页面逻辑。改文字请编辑 data.js，不必改这个文件。 */
(function () {
  "use strict";

  var DATA = window.WC_DATA;
  if (!DATA) return;

  var KEY = "willaCoal.littleLight.v1";
  var DEMO_LIT = 4;
  /* Foot of the wooden post inside the 256px lantern sprite. */
  var POST_X = 82.5 / 256;
  var POST_Y = 245 / 256;
  var LANTERN_W = 0.12;
  var WILLA_W = 0.2;
  var WILLA_FOOT_X = 0.526;
  var WILLA_FOOT_Y = 0.978;

  var state = load();
  if (urlLang()) save();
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
  var forestScroll = document.getElementById("forestScroll");
  var forestMap = document.getElementById("forestMap");
  var forestMapImg = document.getElementById("forestMapImg");
  var willa = document.getElementById("willa");
  var spots = [];
  var mapBuilt = false;
  var rewardCopy = null;
  var rewardStep = "letter";
  var viewingWallpaper = "";
  var coalMoods = [];
  var coalFront = 0;
  var toast = document.getElementById("toast");
  var brand = document.getElementById("brand");
  var meowAudio = null;

  function $(id) { return document.getElementById(id); }

  function browserLang() {
    var nav = "";
    try { nav = String(navigator.language || navigator.userLanguage || "").toLowerCase(); } catch (err) {}
    return nav.indexOf("zh") === 0 ? "zh" : "en";
  }

  function urlLang() {
    try {
      var q = new URLSearchParams(location.search).get("lang");
      if (q === "en" || q === "zh") return q;
    } catch (err) {}
    return "";
  }

  function defaultState() {
    return { lanterns: 0, lastCheckIn: null, history: [], lang: browserLang(), sound: false, reward: null, coalMood: null };
  }

  function load() {
    var base = defaultState();
    var forced = urlLang();
    if (forced) base.lang = forced;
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
      if (forced) base.lang = forced;
      else if (raw.lang === "en" || raw.lang === "zh") base.lang = raw.lang;
      else base.lang = browserLang();
      base.sound = raw.sound === true;
      if (raw.coalMood === "happy" || raw.coalMood === "hello" || raw.coalMood === "comfort" || raw.coalMood === "sleep" || raw.coalMood === "curious") {
        base.coalMood = raw.coalMood;
      }
      if (raw.reward && raw.reward.granted) {
        var seen = raw.reward.seen || {};
        base.reward = {
          granted: true,
          wish: typeof raw.reward.wish === "string" ? Array.from(raw.reward.wish).slice(0, 40).join("") : "",
          seen: { letter: !!seen.letter, art: !!seen.art, wish: !!seen.wish },
          wallpaper: raw.reward.wallpaper === "1" || raw.reward.wallpaper === "2" ? raw.reward.wallpaper : ""
        };
      }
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
    for (var i = 0; i < coalMoods.length; i++) {
      if (coalMoods[i].id === id) return coalMoods[i];
    }
    return coalMoods[0] || { id: id || "hello", label: { zh: "", en: "" }, lines: { zh: [""], en: [""] }, image: "", motion: "sway", color: "#E6C27A" };
  }

  function activeMoodId() {
    return state.coalMood || "hello";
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
    return activeMoodId();
  }

  function currentLine() {
    var lang = state.lang;
    if (state.coalMood) {
      var mood = moodById(state.coalMood);
      var lines = (mood.lines && mood.lines[lang]) || [""];
      var idx = session.replyIndex || 0;
      return lines[idx % lines.length];
    }
    if (session.phase === "greeting") {
      var hello = DATA.greetings[periodOf()][lang];
      return hello[pickIndex(hello.length, periodOf())];
    }
    if (session.phase === "replying" || session.phase === "lit") {
      var mood = moodById(session.moodId);
      var replies = (mood.lines && mood.lines[lang]) || [""];
      return replies[session.replyIndex % replies.length];
    }
    var rest = DATA.already[lang];
    return rest[pickIndex(rest.length, "rest")];
  }

  function shownLanterns() {
    if (session.phase === "replying") return Math.max(0, state.lanterns - 1);
    return state.lanterns;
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

  function buildMoods() {
    if (!coalMoods.length) return;
    var html = "";
    coalMoods.forEach(function (mood) {
      html +=
        '<button type="button" class="mood" data-mood="' + mood.id + '" aria-pressed="false" style="--mood:' + mood.color + '">' +
          '<span class="mood-art"><img alt="" src="' + mood.image + '"></span>' +
          '<span class="mood-label"></span>' +
        "</button>";
    });
    moodsEl.innerHTML = html;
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

  function paintCoal(moodId) {
    var mood = moodById(moodId);
    var url = mood && mood.image;
    if (!url) return;
    var imgs = [$("coalImg"), $("coalImgB")];
    var front = imgs[coalFront];
    var back = imgs[1 - coalFront];
    if (front.getAttribute("src") === url && front.classList.contains("is-front")) {
      coalSvg.setAttribute("hidden", "");
      coalSvg.style.display = "none";
      return;
    }
    function show() {
      back.classList.add("is-front");
      front.classList.remove("is-front");
      coalFront = 1 - coalFront;
      coalSvg.setAttribute("hidden", "");
      coalSvg.style.display = "none";
    }
    if (back.getAttribute("src") !== url) {
      back.onload = function () { back.onload = null; show(); };
      back.onerror = function () { back.onerror = null; };
      back.src = url;
    } else {
      show();
    }
  }

  var motionGen = 0;

  function playMoodMotion(motion) {
    var el = $("coalMotion");
    if (!el) return;
    var gestures = ["is-bounce", "is-wave", "is-sway", "is-tilt"];
    if (reduceMotion) {
      el.className = "coal-motion";
      return;
    }
    if (motion === "breathe") {
      if (el.classList.contains("is-breathe") && !gestures.some(function (name) { return el.classList.contains(name); })) return;
      gestures.forEach(function (name) { el.classList.remove(name); });
      el.classList.remove("is-idle");
      el.classList.add("is-breathe");
      return;
    }
    if (motion === "idle") {
      if (gestures.some(function (name) { return el.classList.contains(name); })) return;
      el.classList.remove("is-breathe");
      if (!el.classList.contains("is-idle")) el.classList.add("is-idle");
      return;
    }
    var cls = { bounce: "is-bounce", wave: "is-wave", sway: "is-sway", tilt: "is-tilt" }[motion];
    if (!cls) return;
    motionGen += 1;
    var gen = motionGen;
    el.classList.remove("is-idle", "is-breathe");
    gestures.forEach(function (name) { el.classList.remove(name); });
    void el.offsetWidth;
    el.classList.add(cls);
    function done(event) {
      if (event.target !== el) return;
      el.removeEventListener("animationend", done);
      if (gen !== motionGen) return;
      el.classList.remove(cls);
      if (state.coalMood !== "sleep") el.classList.add("is-idle");
    }
    el.addEventListener("animationend", done);
  }

  function buildMap() {
    if (mapBuilt || !spots.length) return;
    spots.forEach(function (spot, index) {
      var el = document.createElement("span");
      el.className = "lantern off";
      el.dataset.i = String(index);
      var left = (spot.x - POST_X * LANTERN_W) * 100;
      var top = (spot.y - POST_Y * (LANTERN_W / 3)) * 100;
      el.style.left = left + "%";
      el.style.top = top + "%";
      var img = document.createElement("img");
      img.alt = "";
      img.src = DATA.art.lanternOff;
      var halo = document.createElement("span");
      halo.className = "halo";
      halo.style.animationDelay = (index * 0.17) + "s";
      el.appendChild(img);
      el.appendChild(halo);
      forestMap.appendChild(el);
    });
    mapBuilt = true;
  }

  function lanternEl(index) {
    if (!forestMap || index < 0) return null;
    return forestMap.querySelector('.lantern[data-i="' + index + '"]');
  }

  function updateLanterns(shown) {
    if (!mapBuilt) return;
    var lit = Math.max(0, Math.min(shown, spots.length));
    var nodes = forestMap.querySelectorAll(".lantern");
    for (var i = 0; i < nodes.length; i++) {
      var on = i < lit;
      nodes[i].classList.toggle("on", on);
      nodes[i].classList.toggle("off", !on);
      var img = nodes[i].querySelector("img");
      var want = on ? DATA.art.lanternOn : DATA.art.lanternOff;
      if (img.dataset.state !== (on ? "on" : "off")) {
        img.src = want;
        img.dataset.state = on ? "on" : "off";
      }
    }
  }

  function renderForest() {
    updateLanterns(shownLanterns());
    forestCount.textContent = ui().litCount.replace("{n}", String(shownLanterns()));
  }

  function scrollForestToBottom() {
    if (!forestScroll) return;
    requestAnimationFrame(function () {
      forestScroll.scrollTop = forestScroll.scrollHeight;
    });
  }

  function scrollLanternIntoView(el) {
    return new Promise(function (resolve) {
      if (!el || !forestScroll) { resolve(); return; }
      var dest = el.offsetTop - forestScroll.clientHeight * 0.42 + el.offsetHeight * 0.35;
      var max = forestScroll.scrollHeight - forestScroll.clientHeight;
      dest = Math.max(0, Math.min(dest, max));
      var start = forestScroll.scrollTop;
      if (reduceMotion || Math.abs(dest - start) < 6) {
        forestScroll.scrollTop = dest;
        resolve();
        return;
      }
      var t0 = performance.now();
      var dur = 680;
      function step(now) {
        var t = Math.min(1, (now - t0) / dur);
        var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        forestScroll.scrollTop = start + (dest - start) * e;
        if (t < 1) requestAnimationFrame(step);
        else resolve();
      }
      requestAnimationFrame(step);
    });
  }

  function revealForest() {
    if (!forestScroll) return;
    var rect = forestScroll.getBoundingClientRect();
    if (rect.top < 12 || rect.bottom > window.innerHeight - 8) {
      var top = window.scrollY + rect.top - 16;
      window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" });
    }
  }

  function placeWilla(spot) {
    if (!willa || !spot) return;
    var hFrac = WILLA_W * (1536 / 1024) / 3;
    var dir = spot.x < 0.55 ? 1 : -1;
    var footX = Math.min(0.88, Math.max(0.12, spot.x + dir * 0.16));
    var footY = Math.min(0.992, spot.y + 0.008);
    willa.style.left = ((footX - WILLA_FOOT_X * WILLA_W) * 100) + "%";
    willa.style.top = ((footY - WILLA_FOOT_Y * hFrac) * 100) + "%";
  }

  function render() {
    var copy = ui();
    var pose = currentPose();
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    document.title = DATA.title;
    titleText.textContent = DATA.title;
    tagline.textContent = copy.tagline;
    if ($("calTileTitle")) $("calTileTitle").textContent = copy.calendar;
    if ($("calTile")) $("calTile").setAttribute("aria-label", copy.calendar);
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
    if (forestMapImg) forestMapImg.alt = copy.mapAlt;
    if (willa) willa.alt = copy.willaAlt;
    var earned = !!(state.reward && state.reward.granted);
    $("cardLeaf").hidden = !earned;
    $("forestLeaf").hidden = !earned;
    if (earned && rewardCopy) {
      var badge = rewardUi().badge;
      $("cardLeaf").setAttribute("aria-label", badge);
      $("forestLeaf").setAttribute("aria-label", badge);
    }
    if (forestMap) forestMap.classList.toggle("is-tree-lit", earned);
    lineEl.textContent = currentLine();
    moodsEl.setAttribute("aria-label", copy.moodsAria);

    card.className = "card is-" + session.phase;
    card.dataset.coalMood = state.coalMood || "";
    if (session.phase === "settled") {
      card.classList.add(periodOf() === "night" ? "is-sleeping" : "is-playing");
    }

    paintCoal(pose);
    if (state.coalMood && moodById(state.coalMood).motion === "breathe") playMoodMotion("breathe");
    else playMoodMotion("idle");

    var buttons = moodsEl.querySelectorAll(".mood");
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var mood = moodById(btn.getAttribute("data-mood"));
      var label = btn.querySelector(".mood-label");
      if (label && mood.label) label.textContent = mood.label[state.lang] || "";
      btn.setAttribute("aria-pressed", state.coalMood === mood.id ? "true" : "false");
      btn.disabled = false;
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

  function lampPoint(el) {
    var rect = el.getBoundingClientRect();
    return {
      left: rect.left + rect.width * 0.6,
      top: rect.top + rect.height * 0.34,
      width: 0,
      height: 0
    };
  }

  function sparkOrigin(btn) {
    var live = btn.getBoundingClientRect();
    if (live.bottom < 0 || live.top > window.innerHeight) {
      var fr = forestScroll.getBoundingClientRect();
      return { left: fr.left + fr.width * 0.5, top: fr.top + 20, width: 0, height: 0 };
    }
    return live;
  }

  function chooseMood(mood, btn) {
    var lines = (mood.lines && mood.lines.zh) || [""];
    if (session.moodId === mood.id) session.replyIndex = ((session.replyIndex || 0) + 1) % lines.length;
    else session.replyIndex = Math.floor(Math.random() * lines.length);
    session.moodId = mood.id;
    state.coalMood = mood.id;
    var lighting = !locked && state.lastCheckIn !== todayKey();
    if (!lighting) {
      save();
      render();
      playMoodMotion(mood.motion);
      return;
    }
    locked = true;
    var token = ++flowToken;
    session.phase = "replying";
    state.lanterns += 1;
    state.lastCheckIn = todayKey();
    state.history.push({ date: state.lastCheckIn, mood: mood.id });
    save();
    render();
    playMoodMotion(mood.motion);

    var index = state.lanterns - 1;
    var spot = spots[index];
    var el = lanternEl(index);

    if (reduceMotion || !spot || !el) {
      session.phase = "settled";
      render();
      if (!spot) {
        var last = lanternEl(spots.length - 1);
        if (last) last.classList.add("bloom");
      }
      maybeReward(index);
      return;
    }

    revealForest();
    scrollLanternIntoView(el).then(function () {
      if (token !== flowToken) return "stop";
      placeWilla(spot);
      return fly(sparkOrigin(btn), lampPoint(lanternEl(index)));
    }).then(function (flag) {
      if (flag === "stop" || token !== flowToken) return "stop";
      session.phase = "lit";
      render();
      var litEl = lanternEl(index);
      if (litEl) litEl.classList.add("bloom");
      willa.classList.add("show");
      return delay(1200);
    }).then(function (flag) {
      if (flag === "stop" || token !== flowToken) return "stop";
      willa.classList.remove("show");
      return delay(720);
    }).then(function (flag) {
      if (flag === "stop" || token !== flowToken) return;
      session.phase = "settled";
      render();
      maybeReward(index);
    });
  }

  function maybeReward(index) {
    if (!spots.length || index !== spots.length - 1) return;
    if (state.reward && state.reward.granted) return;
    beginReward();
  }

  function beginReward() {
    state.reward = {
      granted: true,
      wish: (state.reward && state.reward.wish) || "",
      seen: { letter: false, art: false, wish: false }
    };
    save();
    render();
    revealForest();
    scrollForestToTop().then(function () {
      return delay(reduceMotion ? 160 : 800);
    }).then(function () {
      return showCompleteScene();
    }).then(function () {
      openGiftScreen();
    });
  }

  function showCompleteScene() {
    return new Promise(function (resolve) {
      var scene = $("completeScene");
      var img = $("completeImg");
      if (!scene || !img) { resolve(); return; }
      var src = (rewardCopy && rewardCopy.complete) || "assets/rewards/forest-complete.jpg";
      var hint = $("completeHint");
      if (hint) hint.textContent = rewardUi().continueHint || "";
      function reveal() {
        scene.hidden = false;
        requestAnimationFrame(function () { scene.classList.add("show"); });
        var done = false;
        function finish() {
          if (done) return;
          done = true;
          scene.removeEventListener("click", finish);
          scene.classList.remove("show");
          setTimeout(function () {
            scene.hidden = true;
            resolve();
          }, reduceMotion ? 0 : 700);
        }
        scene.addEventListener("click", finish);
        setTimeout(finish, reduceMotion ? 700 : 5600);
      }
      if (img.getAttribute("src") !== src) {
        img.onload = function () { img.onload = null; reveal(); };
        img.onerror = function () { img.onerror = null; reveal(); };
        img.src = src;
      } else {
        reveal();
      }
    });
  }

  function scrollForestToTop() {
    return new Promise(function (resolve) {
      if (!forestScroll) { resolve(); return; }
      var start = forestScroll.scrollTop;
      if (reduceMotion || start < 8) {
        forestScroll.scrollTop = 0;
        resolve();
        return;
      }
      var t0 = performance.now();
      function step(now) {
        var t = Math.min(1, (now - t0) / 800);
        var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        forestScroll.scrollTop = start * (1 - e);
        if (t < 1) requestAnimationFrame(step);
        else resolve();
      }
      requestAnimationFrame(step);
    });
  }

  function rewardUi() {
    if (!rewardCopy) return {};
    return rewardCopy.ui[state.lang] || rewardCopy.ui.zh;
  }

  function allGiftsSeen() {
    var seen = state.reward && state.reward.seen;
    return !!(seen && seen.letter && seen.art && seen.wish);
  }

  function ensureFallingLeaves() {
    var field = $("leafField");
    if (!field || field.dataset.ready || !rewardCopy) return;
    field.dataset.ready = "1";
    for (var i = 0; i < 8; i++) {
      var img = document.createElement("img");
      img.src = rewardCopy.leaf;
      img.alt = "";
      img.className = "fall-leaf";
      img.style.left = (4 + (i * 12) % 90) + "%";
      img.style.width = (14 + (i % 4) * 7) + "px";
      img.style.animationDuration = (8 + (i % 5) * 1.6) + "s";
      img.style.animationDelay = (-i * 1.4) + "s";
      img.style.opacity = String(0.28 + (i % 3) * 0.16);
      field.appendChild(img);
    }
  }

  function fillGiftLabels() {
    var copy = rewardUi();
    var screen = rewardCopy.screen || {};
    $("giftKicker").textContent = screen.title || "32 Lights";
    $("giftScript").textContent = screen.script || "The Tree of Wishes";
    $("giftSubEn").textContent = screen.subtitleEn || "";
    $("giftSubZh").textContent = screen.subtitleZh || "";
    $("giftNameLetter").textContent = copy.giftLetter || "";
    $("giftNameArt").textContent = copy.limited || "";
    $("giftNameLeaf").textContent = copy.giftLeaf || "";
    var closeLabel = (screen.close && screen.close[state.lang]) || "";
    $("giftClose").textContent = closeLabel;
    $("giftBack").textContent = (screen.back && screen.back[state.lang]) || "";
    if (rewardCopy.letterArt) $("giftLetterImg").src = rewardCopy.letterArt;
    var chosen = wallpaperById(state.reward && state.reward.wallpaper) || (rewardCopy.wallpapers && rewardCopy.wallpapers[0]);
    if (chosen) $("giftArtImg").src = chosen.src;
    if (rewardCopy.leaf) $("giftLeafImg").src = rewardCopy.leaf;
  }

  function wallpaperById(id) {
    var list = (rewardCopy && rewardCopy.wallpapers) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function wallpaperLabel(item) {
    if (!item) return "";
    return state.lang === "en" ? (item.en || item.zh || "") : (item.zh || item.en || "");
  }

  function renderWallpaperChoice() {
    var copy = rewardUi();
    var pair = $("wallpaperPair");
    var list = rewardCopy.wallpapers || [];
    var mine = state.reward && state.reward.wallpaper;
    pair.innerHTML = "";
    list.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wallpaper-card" + (mine === item.id ? " mine" : "");
      btn.dataset.wallpaper = item.id;
      var img = document.createElement("img");
      img.alt = wallpaperLabel(item);
      img.src = item.src;
      var caption = document.createElement("span");
      caption.textContent = wallpaperLabel(item) + (mine === item.id ? " · " + (copy.mine || "") : "");
      btn.appendChild(img);
      btn.appendChild(caption);
      pair.appendChild(btn);
    });
  }

  function showWallpaperFull(id) {
    var item = wallpaperById(id);
    if (!item) return;
    viewingWallpaper = id;
    $("wallpaperChoice").hidden = true;
    $("wallpaperFull").hidden = false;
    $("rewardArt").src = item.src;
    $("rewardArt").alt = wallpaperLabel(item);
    var copy = rewardUi();
    $("saveHint").textContent = copy.saveHint || "";
    $("saveLink").textContent = copy.save || "";
    $("saveLink").href = item.src;
    $("saveLink").setAttribute("download", "willa-coal-wallpaper-" + item.id + ".jpg");
    $("wallpaperOther").textContent = copy.viewOther || "";
    var isMine = state.reward && state.reward.wallpaper === id;
    $("wallpaperSet").hidden = !!isMine;
    $("wallpaperSet").textContent = copy.setMine || "";
    if (isMine) $("wallpaperOther").textContent = (copy.viewOther || "") ;
  }

  function updateGiftChecks() {
    var seen = (state.reward && state.reward.seen) || {};
    var gifts = document.querySelectorAll(".gift");
    for (var i = 0; i < gifts.length; i++) {
      var id = gifts[i].getAttribute("data-gift");
      gifts[i].classList.toggle("seen", !!seen[id]);
    }
    if ($("giftClose")) $("giftClose").hidden = !allGiftsSeen();
  }

  function showRewardStep(step) {
    rewardStep = step;
    $("panelLetter").hidden = step !== "letter";
    $("panelArt").hidden = step !== "art";
    $("panelWish").hidden = step !== "wish";
    var copy = rewardUi();
    if (step === "letter") {
      var letter = (rewardCopy.letter && (rewardCopy.letter[state.lang] || rewardCopy.letter.zh)) || { paragraphs: [] };
      $("letterDraft").textContent = copy.draftMark || "";
      $("letterGreet").textContent = letter.greeting || "";
      var body = $("letterBody");
      body.innerHTML = "";
      (letter.paragraphs || []).forEach(function (text) {
        var p = document.createElement("p");
        p.textContent = text;
        body.appendChild(p);
      });
      $("letterSign").textContent = letter.sign || "";
    } else if (step === "art") {
      $("limitedLabel").textContent = copy.limited || "";
      $("wallpaperHint").textContent = copy.pickWallpaper || "";
      $("wallpaperChoice").hidden = false;
      $("wallpaperFull").hidden = true;
      renderWallpaperChoice();
    } else {
      $("wishLabel").textContent = copy.wishPrompt || "";
      var input = $("wishInput");
      input.placeholder = copy.wishPlaceholder || "";
      input.value = (state.reward && state.reward.wish) || "";
      updateWishCount();
      $("rewardNext").textContent = copy.keep || "";
      var leaf = $("wishLeaf");
      leaf.src = rewardCopy.leaf;
      leaf.classList.remove("falling", "landed");
      if (reduceMotion) leaf.classList.add("landed");
      else requestAnimationFrame(function () { leaf.classList.add("falling"); });
    }
  }

  function openGiftScreen() {
    if (!rewardCopy) return;
    ensureFallingLeaves();
    fillGiftLabels();
    updateGiftChecks();
    $("giftDetail").hidden = true;
    $("giftScreen").hidden = false;
    $("reward").hidden = false;
    document.body.classList.add("reward-open");
  }

  function openGift(which) {
    if (!state.reward) return;
    if (!state.reward.seen) state.reward.seen = {};
    state.reward.seen[which] = true;
    save();
    updateGiftChecks();
    $("giftScreen").hidden = true;
    $("giftDetail").hidden = false;
    showRewardStep(which);
  }

  function backToGifts() {
    if (rewardStep === "wish" && state.reward) {
      state.reward.wish = Array.from($("wishInput").value).slice(0, 40).join("");
      save();
    }
    if (rewardStep === "art" && $("wallpaperFull") && !$("wallpaperFull").hidden) {
      $("wallpaperFull").hidden = true;
      $("wallpaperChoice").hidden = false;
      renderWallpaperChoice();
      return;
    }
    $("giftDetail").hidden = true;
    $("giftScreen").hidden = false;
    updateGiftChecks();
  }

  function closeReward() {
    $("reward").hidden = true;
    document.body.classList.remove("reward-open");
    var scene = $("completeScene");
    if (scene) {
      scene.hidden = true;
      scene.classList.remove("show");
    }
  }

  function updateWishCount() {
    var input = $("wishInput");
    var chars = Array.from(input.value);
    if (chars.length > 40) {
      input.value = chars.slice(0, 40).join("");
      chars = chars.slice(0, 40);
    }
    $("wishCount").textContent = chars.length + " / 40";
  }

  function nextReward() {
    backToGifts();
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

  function applyDemo(mode) {
    state.lanterns = mode === "full" ? 31 : DEMO_LIT;
    state.lastCheckIn = null;
    state.history = [];
    state.reward = null;
  }

  function resetDemo() {
    flowToken += 1;
    locked = false;
    closeReward();
    applyDemo("few");
    session = freshSession();
    coalBtn.classList.remove("is-squint", "is-flick", "is-hop");
    bubble.classList.remove("show");
    if (willa) willa.classList.remove("show");
    var blooms = forestMap ? forestMap.querySelectorAll(".lantern.bloom") : [];
    for (var i = 0; i < blooms.length; i++) blooms[i].classList.remove("bloom");
    save();
    render();
    scrollForestToBottom();
    showToast(ui().resetToast);
  }

  function bind() {
    moodsEl.addEventListener("click", function (event) {
      var btn = event.target.closest(".mood");
      if (!btn || btn.disabled || !mapBuilt) return;
      chooseMood(moodById(btn.getAttribute("data-mood")), btn);
    });

    coalBtn.addEventListener("click", function () { pet(); });

    langBtn.addEventListener("click", function () {
      state.lang = state.lang === "zh" ? "en" : "zh";
      save();
      render();
      if (!$("reward").hidden && rewardCopy) {
        fillGiftLabels();
        if (!$("giftDetail").hidden) showRewardStep(rewardStep);
      }
    });

    function onBadge(event) {
      event.preventDefault();
      event.stopPropagation();
      if (state.reward && state.reward.granted) openGiftScreen();
    }
    $("cardLeaf").addEventListener("click", onBadge);
    $("forestLeaf").addEventListener("click", onBadge);
    $("giftClose").addEventListener("click", function () {
      if (allGiftsSeen()) closeReward();
    });
    $("giftBack").addEventListener("click", backToGifts);
    $("rewardNext").addEventListener("click", function (event) {
      event.stopPropagation();
      backToGifts();
    });
    $("wallpaperPair").addEventListener("click", function (event) {
      var card = event.target.closest(".wallpaper-card");
      if (!card || !state.reward) return;
      state.reward.wallpaper = card.dataset.wallpaper;
      save();
      if (rewardCopy.wallpapers) {
        var chosen = wallpaperById(state.reward.wallpaper);
        if (chosen) $("giftArtImg").src = chosen.src;
      }
      renderWallpaperChoice();
      showWallpaperFull(state.reward.wallpaper);
    });
    $("wallpaperOther").addEventListener("click", function () {
      var list = (rewardCopy && rewardCopy.wallpapers) || [];
      if (list.length < 2) return;
      var next = list[0].id === viewingWallpaper ? list[1].id : list[0].id;
      showWallpaperFull(next);
    });
    $("wallpaperSet").addEventListener("click", function () {
      if (!state.reward || !viewingWallpaper) return;
      state.reward.wallpaper = viewingWallpaper;
      save();
      var chosen = wallpaperById(viewingWallpaper);
      if (chosen) $("giftArtImg").src = chosen.src;
      showWallpaperFull(viewingWallpaper);
    });
    document.querySelector(".gift-row").addEventListener("click", function (event) {
      var gift = event.target.closest(".gift");
      if (!gift) return;
      openGift(gift.getAttribute("data-gift"));
    });
    $("wishInput").addEventListener("input", updateWishCount);
    $("wishLeaf").addEventListener("animationend", function (event) {
      if (event.animationName === "leaf-fall") $("wishLeaf").classList.add("landed");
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
  var demoParam = params.get("demo");
  var demoMode = demoParam === "full" ? "full" : (demoParam === "1" ? "few" : "");
  if (demoMode) {
    applyDemo(demoMode);
    save();
    session = freshSession();
    locked = false;
  }

  bind();
  render();

  Promise.all([
    fetch(DATA.art.spots).then(function (res) { return res.json(); }),
    fetch(DATA.art.reward).then(function (res) { return res.json(); }),
    fetch(DATA.art.coalMoods).then(function (res) { return res.json(); })
  ]).then(function (pair) {
    var data = pair[0];
    rewardCopy = pair[1];
    coalMoods = (pair[2] && pair[2].moods) || [];
    spots = (data.spots || []).slice().sort(function (a, b) { return a.n - b.n; });
    buildMoods();
    buildMap();
    render();
    if (demoMode === "full" && spots.length) {
      revealForest();
      scrollLanternIntoView(lanternEl(spots.length - 1));
      showToast(ui().resetToastFull);
    } else {
      scrollForestToBottom();
      if (demoMode === "few") showToast(ui().resetToast);
    }
  }).catch(function () {
    if (demoMode === "full") showToast(ui().resetToastFull);
    else if (demoMode === "few") showToast(ui().resetToast);
  });
})();
