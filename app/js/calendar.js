(function () {
  var KEY = "willaCoal.littleLight.v1";
  var MONTHS_ZH = ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];
  var MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var wideQuery = window.matchMedia("(min-width: 900px)");
  var data = null;
  var lang = "zh";
  var picked = {};

  function $(id) { return document.getElementById(id); }

  function browserLang() {
    var nav = "";
    try { nav = String(navigator.language || navigator.userLanguage || "").toLowerCase(); } catch (e) {}
    return nav.indexOf("zh") === 0 ? "zh" : "en";
  }

  function readLang() {
    var q = "";
    try { q = new URLSearchParams(location.search).get("lang") || ""; } catch (e) {}
    if (q === "en" || q === "zh") {
      writeLang(q);
      return q;
    }
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "");
      if (raw && (raw.lang === "en" || raw.lang === "zh")) return raw.lang;
    } catch (e) { /* use the browser language */ }
    return browserLang();
  }

  function writeLang(next) {
    var raw = {};
    try {
      var parsed = JSON.parse(localStorage.getItem(KEY) || "");
      if (parsed && typeof parsed === "object") raw = parsed;
    } catch (e) { raw = {}; }
    raw.lang = next;
    localStorage.setItem(KEY, JSON.stringify(raw));
  }

  function copy() {
    return (data.ui && (data.ui[lang] || data.ui.zh)) || {};
  }

  function text(field) {
    if (!field) return "";
    if (typeof field === "string") return field;
    return field[lang] || field.zh || field.en || "";
  }

  function monthName(id) {
    var parts = String(id || "").split("-");
    var n = parseInt(parts[1], 10);
    var names = lang === "en" ? MONTHS_EN : MONTHS_ZH;
    if (n >= 1 && n <= 12) return (parts[0] ? parts[0] + " · " : "") + names[n - 1];
    return String(id || "");
  }

  function hintLine(ui) {
    var a = ui.hint || "";
    var b = ui.hintEn || "";
    return b && b !== a ? a + " / " + b : a;
  }

  function variantsOf(entry) {
    var list = [];
    if (entry.phone && entry.phone.image) list.push(Object.assign({ id: "phone" }, entry.phone));
    if (entry.desktop && entry.desktop.image) list.push(Object.assign({ id: "desktop" }, entry.desktop));
    if (!list.length && entry.image) {
      list.push({ id: "phone", image: entry.image, preview: entry.preview, filename: entry.filename });
    }
    return list;
  }

  function currentVariant(entry, key) {
    var list = variantsOf(entry);
    if (!list.length) return null;
    var want = picked[key] || (wideQuery.matches ? "desktop" : "phone");
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === want) return { list: list, item: list[i] };
    }
    return { list: list, item: list[0] };
  }

  function openViewer(src, alt) {
    var ui = copy();
    var img = $("viewerImg");
    img.alt = alt || ui.previewAlt || "";
    if (img.getAttribute("src") !== src) img.src = src;
    $("viewerHint").textContent = hintLine(ui);
    $("viewerClose").textContent = ui.close || "Close";
    $("viewer").hidden = false;
  }

  function addVariantControl(parent, pack, key, alt) {
    var ui = copy();
    var item = pack.item;
    var link = document.createElement("a");
    link.className = "cal-shot is-" + item.id;
    link.href = item.image;
    var img = document.createElement("img");
    img.alt = alt || "";
    img.loading = "lazy";
    img.src = item.preview || item.image;
    link.appendChild(img);
    link.addEventListener("click", function (event) {
      event.preventDefault();
      openViewer(item.image, alt);
    });
    parent.appendChild(link);

    if (pack.list.length > 1) {
      var bar = document.createElement("div");
      bar.className = "cal-variants";
      bar.setAttribute("role", "group");
      pack.list.forEach(function (variant) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cal-variant";
        btn.textContent = ui[variant.id] || variant.id;
        btn.setAttribute("aria-pressed", variant.id === item.id ? "true" : "false");
        btn.addEventListener("click", function () {
          picked[key] = variant.id;
          render();
        });
        bar.appendChild(btn);
      });
      parent.appendChild(bar);
    }

    var hint = document.createElement("p");
    hint.className = "cal-hint";
    hint.textContent = hintLine(ui);
    parent.appendChild(hint);

    var a = document.createElement("a");
    a.className = "cal-download";
    a.href = item.image;
    a.setAttribute("download", item.filename || "");
    a.textContent = "Download · " + ((data.ui && data.ui.zh && data.ui.zh.download) || "免费下载");
    parent.appendChild(a);
  }

  function renderYear() {
    var gift = data.gift || {};
    var ui = copy();
    var card = $("yearCard");
    var pack = currentVariant(gift, "year");
    card.hidden = !pack;
    card.innerHTML = "";
    if (!pack) return;
    var kicker = document.createElement("p");
    kicker.className = "cal-kicker";
    kicker.textContent = "Free · 免费";
    var title = document.createElement("h1");
    title.textContent = text(gift.title);
    var line = document.createElement("p");
    line.className = "cal-line";
    line.textContent = text(gift.line);
    card.appendChild(kicker);
    card.appendChild(title);
    card.appendChild(line);
    addVariantControl(card, pack, "year", ui.previewAlt);
  }

  function renderMonths() {
    var list = (data.months || []).slice().sort(function (a, b) {
      return String(b.month).localeCompare(String(a.month));
    });
    var title = $("monthsTitle");
    var host = $("monthList");
    host.innerHTML = "";
    if (!list.length) {
      title.hidden = true;
      return;
    }
    title.hidden = false;
    title.textContent = copy().months || "";
    list.forEach(function (entry) {
      var pack = currentVariant(entry, "m-" + entry.month);
      if (!pack) return;
      var card = document.createElement("article");
      card.className = "cal-month";
      var h = document.createElement("h2");
      h.textContent = text(entry.title) || monthName(entry.month);
      card.appendChild(h);
      var note = text(entry.note);
      if (note) {
        var p = document.createElement("p");
        p.className = "cal-note";
        p.textContent = note;
        card.appendChild(p);
      }
      addVariantControl(card, pack, "m-" + entry.month, h.textContent);
      host.appendChild(card);
    });
  }

  function render() {
    if (!data) return;
    var ui = copy();
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    $("calBack").textContent = ui.back || "Back";
    $("langBtn").textContent = lang === "zh" ? "EN" : "中";
    $("langBtn").setAttribute("aria-label", lang === "zh" ? "切换到英文" : "Switch to Chinese");
    var gift = data.gift || {};
    document.title = text(gift.title) || "2027 Calendar";
    renderYear();
    renderMonths();
  }

  $("langBtn").addEventListener("click", function () {
    lang = lang === "zh" ? "en" : "zh";
    writeLang(lang);
    render();
  });
  $("viewerClose").addEventListener("click", function () { $("viewer").hidden = true; });
  $("viewer").addEventListener("click", function (event) {
    if (event.target === $("viewer")) $("viewer").hidden = true;
  });
  if (wideQuery.addEventListener) {
    wideQuery.addEventListener("change", function () { render(); });
  }

  lang = readLang();
  fetch("content/calendar.json")
    .then(function (res) { return res.json(); })
    .then(function (json) {
      data = json;
      render();
    });
})();
