(() => {
  "use strict";

  const B = window.BOOK || {};
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const stage = $("stage");
  const wrap = $("bookWrap");
  const bookEl = $("book");
  const prevBtn = $("prev");
  const nextBtn = $("next");
  const whereEl = $("where");
  const hintEl = $("hint");
  const contentsBtn = $("toContents");
  const soundBtn = $("sound");
  const lightbox = $("lightbox");
  const lbImg = lightbox.querySelector("img");
  const lbCap = lightbox.querySelector("figcaption");
  const lbClose = lightbox.querySelector(".close");

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const canHover = matchMedia("(hover: hover)");
  const DUR = () => (reduceMotion.matches ? 0 : 900);

  const store = {
    get(k) { try { return localStorage.getItem("book:" + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem("book:" + k, v); } catch (e) { /* private mode */ } },
  };

  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const paras = (s) =>
    String(s || "").trim() === ""
      ? ""
      : esc(s).split(/\n\s*\n/).map((p) => `<p>${p.trim().replace(/\n/g, "<br>")}</p>`).join("");
  const WORDS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const hash = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  const tilt = (s, i) => ((hash(String(s) + i) % 9) - 4) * 0.6;

  document.title = B.title || "a book";

  /* "add photos/…" labels for missing files only show while previewing on your own computer,
     never on the live site */
  const local = location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  root.classList.toggle("preview", local);

  /* ---------- logical pages ---------- */

  const userPages = Array.isArray(B.pages) ? B.pages : [];
  const PER_TOC = 15;
  const KINDS = ["chapter", "section", "entry", "photo", "letter"];
  const kindOf = (p) => (p.type === "video" ? "photo" : KINDS.includes(p.type) ? p.type : "entry");
  let inner = [];

  /* long entries and letters flow onto extra pages on their own.
     pages are measured once at a fixed size; everything is sized in em, so it holds at every size */
  let measurer = null;
  function fits(page) {
    if (!measurer) {
      measurer = document.createElement("div");
      measurer.className = "measurer";
      measurer.setAttribute("aria-hidden", "true");
      document.body.appendChild(measurer);
    }
    measurer.innerHTML = `<div class="face front ${page.kind}">${render(page)}</div>`;
    const el = measurer.querySelector(".body, .letter-text");
    return !el || el.scrollHeight <= el.clientHeight + 1;
  }

  function emptiness() {
    const pg = measurer.querySelector(".pg");
    const cs = getComputedStyle(pg);
    const avail = pg.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    let top = Infinity, bottom = -Infinity;
    for (const el of pg.children) {
      if (el.classList.contains("folio")) continue;
      const r = el.getBoundingClientRect();
      if (!r.height) continue;
      top = Math.min(top, r.top);
      bottom = Math.max(bottom, r.bottom);
    }
    if (!isFinite(top)) return 1;
    return Math.max(0, Math.min(1, 1 - (bottom - top) / avail));
  }

  function paginate(page) {
    const d = page.data || {};
    if ((page.kind !== "entry" && page.kind !== "letter") || !String(d.text || "").trim() || fits(page)) return [page];
    // a day with photos that doesn't fit on one page. try layouts and keep the best one:
    //  - photos as big as possible
    //  - every page of writing gets a photo (writing, photo, next page, writing, photo...)
    //  - as little empty paper as possible
    if (page.kind === "entry" && (d.photos || []).length) {
      const stk0 = stickerList(d);
      const paras = String(d.text).split(/\n\s*\n/);
      const photos = d.photos;
      let best = null;
      const consider = (pages, extra) => {
        let total = extra;
        for (const pg of pages) {
          if (!fits(pg)) return;
          const pd = pg.data;
          const e = emptiness();
          total += 5 * e * e + ((pd.photos || []).length ? 12 * (1 - (pd.photoScale || 1)) : 5);
        }
        if (!best || total < best.total) best = { pages, total };
      };
      // one page, photos a bit smaller
      for (const ps of [0.92, 0.84, 0.76, 0.7]) consider([{ ...page, data: { ...d, photoScale: ps } }], 0);
      // build one page set from a list of text pieces and the photos for each page
      const build = (texts, share, ps) => texts.map((text, i) => {
        const last = i === texts.length - 1;
        if (i === 0) return { ...page, data: { ...d, photos: share[i], photoScale: ps, text, margin: last ? d.margin : "", footSticker: last } };
        return { kind: "entry", cont: true, data: { type: d.type, photos: share[i], photoScale: ps, text, margin: last ? d.margin : "", stickers: stk0.filter((s) => s.spot !== "title"), footSticker: last } };
      });
      const sharesFor = (m) => {
        const out = [];
        if (photos.length >= m) {
          const per = photos.length / m;
          out.push(Array.from({ length: m }, (_, i) => photos.slice(Math.round(i * per), Math.round((i + 1) * per))));
        } else {
          for (let first = 0; first + photos.length <= m; first++) {
            out.push(Array.from({ length: m }, (_, i) => (i >= first && i < first + photos.length ? [photos[i - first]] : [])));
          }
        }
        return out;
      };
      // two pages: the writing can break between any two sentences, so both pages end up about equally full
      const sentences = [];
      paras.forEach((p, pi) => p.split(/(?<=[.!?)\]])\s+/).forEach((s, si) => sentences.push({ s, newPara: si === 0 && pi > 0 })));
      const joinUnits = (units) => units.map((u, k) => (k === 0 ? u.s : (u.newPara ? "\n\n" : " ") + u.s)).join("");
      for (let cut = 1; cut < sentences.length; cut++) {
        const texts = [joinUnits(sentences.slice(0, cut)), joinUnits(sentences.slice(cut))];
        const midPara = !sentences[cut].newPara;
        for (const share of sharesFor(2)) consider(build(texts, share, 1), 2.2 + (midPara ? 0.4 : 0));
      }
      // three or four pages (lots of photos or writing): break at paragraphs
      const cutsFor = (n, m) => {
        const out = [];
        const rec = (start, left, acc) => {
          if (left === 0) { out.push(acc); return; }
          for (let c = start; c <= n - left; c++) rec(c + 1, left - 1, [...acc, c]);
        };
        rec(1, m - 1, []);
        return out;
      };
      for (let m = 3; m <= Math.min(paras.length, Math.max(3, photos.length), 4); m++) {
        for (const cuts of cutsFor(paras.length, m)) {
          const bounds = [0, ...cuts, paras.length];
          const texts = bounds.slice(0, -1).map((b, i) => paras.slice(b, bounds[i + 1]).join("\n\n"));
          for (const share of sharesFor(m)) consider(build(texts, share, 1), 2.2 * (m - 1));
        }
      }
      if (best) return best.pages;
    }
    const byLine = page.kind === "letter";
    const out = [];
    let rest = String(d.text);
    let first = true;
    for (let guard = 0; rest && guard < 12; guard++) {
      const head = first ? { ...d, sign: "", margin: "", footSticker: false } : { type: d.type };
      const last = { kind: page.kind, cont: !first, data: { ...head, text: rest, sign: d.sign, margin: d.margin, stickers: stickerList(d), footSticker: true } };
      if (fits(last)) { out.push(last); rest = ""; break; }
      const tokens = byLine ? rest.split(/(\n)/) : rest.split(/(\s+)/);
      let lo = 0, hi = tokens.length;
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        if (fits({ kind: page.kind, data: { ...head, text: tokens.slice(0, mid).join("").trimEnd() } })) lo = mid;
        else hi = mid - 1;
      }
      // don't strand a line or two on the next page: pull some text over with it
      const minRest = byLine ? 6 : 24;
      if (tokens.length - lo < minRest) lo = Math.max(Math.min(lo, tokens.length - minRest), Math.floor(lo * 0.6));
      if (lo === 0 && !first) lo = 1;
      // prefer turning the page between paragraphs (or stanzas) when one is close
      let cut = tokens.slice(0, lo).join("").length;
      const para = rest.lastIndexOf("\n\n", cut);
      if (para > 0 && para >= cut * (byLine ? 0.5 : 0.7)) cut = para;
      out.push({ kind: page.kind, cont: !first, data: { ...head, text: rest.slice(0, cut).trimEnd() } });
      rest = rest.slice(cut).replace(/^\s+/, "");
      first = false;
    }
    if (rest) out.push({ kind: page.kind, cont: true, data: { type: d.type, text: rest, sign: d.sign, margin: d.margin, stickers: stickerList(d) } });
    return out;
  }

  function buildInner() {
    const toc = [];
    const flowed = [];
    let season = "";
    userPages.forEach((p) => {
      if (p.type === "chapter") season = p.title || "";
      const pieces = paginate({ kind: kindOf(p), data: p, parent: season });
      const level = p.type === "chapter" ? "toc-ch" : p.type === "section" ? "toc-sec" : season ? "toc-item" : "toc-top";
      if (p.title) toc.push({ level, label: p.title, page: pieces[0] });
      flowed.push(...pieces);
    });
    const tocCount = Math.max(1, Math.ceil(toc.length / PER_TOC));
    const list = [{ kind: "dedication" }];
    for (let c = 0; c < tocCount; c++) list.push({ kind: "contents", items: toc.slice(c * PER_TOC, (c + 1) * PER_TOC), first: c === 0 });
    list.push(...flowed, { kind: "end" });
    let ch = 0;
    list.forEach((p, i) => {
      p.num = i + 1;
      if (p.kind === "chapter" && !(p.data && p.data.unnumbered)) p.chapter = ++ch;
    });
    return list;
  }

  const FIXED = { cover: { kind: "cover" }, back: { kind: "backcover" }, endpaper: { kind: "endpaper" }, blank: { kind: "blank" } };

  const sparkle = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor"/></svg>`;

  const isVideo = (s) => /\.(mp4|webm|m4v|mov)(\?|#|$)/i.test(s || "");
  const playBadge = `<span class="play-badge" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 7l8 5-8 5z" fill="currentColor"/></svg></span>`;

  // stickers: your own transparent images ("stickers/cat.png"), or a built-in name from stickers.js.
  // each can be a plain string or { src, spot, size, tilt }:
  //   spot  "title" (next to the title), "bottom" (bottom-left of the entry), "photo" (on the corner of its first photo)
  //   size  1 is normal, 1.4 is bigger, 0.8 smaller        tilt  degrees, e.g. -10
  const STK = window.STICKERS || {};
  const isImg = (s) => /[./]/.test(s || "");
  const SPOTS = ["title", "bottom", "photo"];
  function stickerList(d) {
    const raw = Array.isArray(d.stickers) ? d.stickers : d.sticker ? [d.sticker] : [];
    const items = raw.map((s) => (typeof s === "string" ? { src: s } : s || {})).filter((s) => s.src);
    const taken = new Set(items.filter((s) => SPOTS.includes(s.spot)).map((s) => s.spot));
    items.forEach((s) => {
      if (!SPOTS.includes(s.spot)) s.spot = SPOTS.find((p) => !taken.has(p)) || "none";
      taken.add(s.spot);
    });
    return items;
  }
  function stk(item, cls) {
    if (!item || !item.src) return "";
    const src = String(item.src);
    const tiltDeg = Number.isFinite(+item.tilt) && item.tilt !== "" && item.tilt != null ? +item.tilt : (hash(src + cls) % 19) - 9;
    const size = +item.size > 0 ? +item.size : 1;
    const style = `--r:${tiltDeg}deg;--s:${size}`;
    if (isImg(src)) {
      return `<span class="stk img ${cls}" style="${style}" aria-hidden="true"><img src="${esc(src)}" alt="" loading="lazy" decoding="async" draggable="false"></span>`;
    }
    return STK[src]
      ? `<span class="stk ${cls}" style="${style}" aria-hidden="true"><svg viewBox="0 0 64 64" stroke="#2b2a4c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${STK[src]}</svg></span>`
      : "";
  }

  // "3/4", "9/16" or 0.75 -> width ÷ height
  const parseRatio = (r) => {
    if (typeof r === "number") return r > 0 ? r : 0;
    const m = String(r || "").match(/^\s*([\d.]+)\s*[/:x]\s*([\d.]+)\s*$/);
    return m && +m[2] ? +m[1] / +m[2] : 0;
  };

  function snap(ph, i, ctx, extra) {
    const o = typeof ph === "string" ? { src: ph } : ph || {};
    const src = o.video || o.src;
    const vid = Boolean(o.video) || isVideo(src);
    const cap = o.caption || "";
    const label = (vid ? "play video" : "enlarge photo") + (cap ? ": " + esc(cap) : "");
    const media = vid
      ? `<video src="${esc(src)}"${o.poster ? ` poster="${esc(o.poster)}"` : ""} muted loop playsinline preload="metadata" disablepictureinpicture aria-hidden="true"></video>${playBadge}`
      : `<img src="${esc(src)}" alt="${esc(o.alt || cap)}" loading="lazy" decoding="async" draggable="false">`;
    // a photo's real shape (ratio) is used when it's alone on a page or in an entry,
    // sized so tall photos don't take over the page
    const r = ctx ? parseRatio(o.ratio) : 0;
    const width = r ? (ctx === "page" ? Math.min(84, 105 * r) : ctx === "collage" ? 100 : Math.min(80, 70 * r)) : 0;
    const sized = r ? ` sized" style="--tilt:${tilt(src, i)}deg;--w:${width.toFixed(1)}%` : `" style="--tilt:${tilt(src, i)}deg`;
    return `<figure class="snap${cap ? "" : " no-cap"}${vid ? " is-video" : ""}${src ? "" : " is-missing"}${sized}">
      <button type="button" class="snap-btn" data-src="${esc(src)}" data-cap="${esc(cap)}"${vid ? ' data-video="1"' : ""} aria-label="${label}">
        <span class="frame"${r ? ` style="aspect-ratio:${r.toFixed(4)}"` : ""}>${media}<span class="missing">${src ? "add " + esc(src) : "no file yet"}</span></span>
      </button>
      ${cap ? `<figcaption>${esc(cap)}</figcaption>` : ""}
      ${extra || (ctx === "page" ? stk(stickerList(o)[0], "corner") : "")}
    </figure>`;
  }

  // several photos or videos on one page, side by side
  function gallery(list, extra) {
    const items = list.map((ph) => (typeof ph === "string" ? { src: ph } : ph || {}));
    return `<div class="gallery n${items.length}">${items
      .map((o, k) => `<div class="gi">${snap({ ...o, ratio: parseRatio(o.ratio) || 0.75 }, k, "collage", k === 0 ? extra : "")}</div>`)
      .join("")}</div>`;
  }

  function render(p) {
    const d = p.data || {};
    const folio = p.num ? `<span class="folio">${p.num}</span>` : "";
    switch (p.kind) {
      case "cover":
        return `<div class="pg">
          <span class="foil-frame" aria-hidden="true"></span>
          <h1 class="cover-title">${esc(B.title)}</h1>
          ${B.subtitle ? `<p class="cover-sub">${esc(B.subtitle)}</p>` : ""}
          ${B.year ? `<p class="cover-year">${esc(B.year)}</p>` : ""}
        </div>`;
      case "backcover":
        return `<div class="pg"><span class="back-mark">${sparkle}</span></div>`;
      case "endpaper":
      case "blank":
        return "";
      case "dedication":
        return `<div class="pg">
          <p class="ded">${esc(B.dedication).replace(/\n/g, "<br>")}</p>
          ${B.signature ? `<p class="ded-sign">${esc(B.signature)}</p>` : ""}
        </div>`;
      case "contents":
        return `<div class="pg">
          ${p.first ? "<h2>contents</h2>" : ""}
          <ol>${p.items
            .map(
              (t) => `<li class="${t.level}"><button type="button" data-goto="${inner.indexOf(t.page)}">
                <span class="toc-label">${esc(t.label)}</span><span class="toc-dots" aria-hidden="true"></span><span class="toc-num">${inner.indexOf(t.page) + 1}</span>
              </button></li>`
            )
            .join("")}</ol>
          ${folio}
        </div>`;
      case "chapter":
        return `<div class="pg">
          ${stk(stickerList(d)[0], "ch")}
          ${d.title && p.chapter ? `<p class="ch-num">chapter ${WORDS[p.chapter - 1] || p.chapter}</p>` : ""}
          <h2>${esc(d.title)}</h2>
          <span class="ch-rule" aria-hidden="true"></span>
          ${d.note ? `<p class="ch-note">${esc(d.note)}</p>` : ""}
          ${folio}
        </div>`;
      case "section":
        return `<div class="pg">
          ${d.title && p.parent ? `<p class="sec-of">${esc(p.parent)}</p>` : ""}
          ${d.title ? `<span class="sec-mark" aria-hidden="true">${sparkle}</span>` : ""}
          <h2>${esc(d.title)}</h2>
          ${d.note ? `<p class="sec-note">${esc(d.note)}</p>` : ""}
          ${folio}
        </div>`;
      case "photo":
        return `<div class="pg">
          ${d.date ? `<p class="date">${esc(d.date)}</p>` : ""}
          ${Array.isArray(d.items) && d.items.length ? gallery(d.items, stk(stickerList(d)[0], "corner")) : snap(d, 0, "page")}
          ${folio}
        </div>`;
      case "letter":
        return `<div class="pg">
          <div class="letter-text">${paras(d.text)}${d.sign ? `<p class="sign">${esc(d.sign)}</p>` : ""}</div>
          ${folio}
        </div>`;
      case "end":
        return `<div class="pg">
          <p class="end-main">${esc(B.ending || "to be continued")}</p>
          ${B.endNote ? `<p class="end-sub">${esc(B.endNote)}</p>` : ""}
        </div>`;
      default: {
        const photos = (d.photos || []).slice(0, 3);
        const st = stickerList(d);
        const at = (spot) => st.find((s) => s.spot === spot);
        const bottomOk = d.footSticker !== false;
        const headStk = d.title ? stk(at("title"), "head") : "";
        const photoItem = photos.length ? at("photo") : null;
        const bottomItem = at("bottom") || (!photos.length && at("photo")) || null;
        const footStk = bottomOk ? stk(bottomItem, "foot") : "";
        const ps = d.photoScale || 1;
        const side = hash(String(d.title || d.date || "")) % 2 ? "left" : "right";
        // margin notes land in a different spot on each page, right after the writing
        const nh = hash(String(d.margin || "") + String(d.title || d.text || "").slice(0, 20));
        const footStyle = `--nr:${(nh % 11) - 6}deg;--nt:${(0.5 + (nh % 5) * 0.15).toFixed(2)}em`;
        return `<div class="pg${p.cont ? " cont" : ""}">
          <header>
            ${headStk}
            ${d.date ? `<p class="date">${esc(d.date)}</p>` : ""}
            ${d.title ? `<h2>${esc(d.title)}</h2>` : ""}
            ${d.place ? `<p class="place">${esc(d.place)}</p>` : ""}
          </header>
          ${photos.length ? `<div class="snaps n${photos.length}${d.bigPhotos ? " big" : ""}" style="--ps:${ps}">${photos.map((ph, k) => snap(ph, k, photos.length === 1 ? (d.bigPhotos ? "page" : "single") : "", k === 0 ? stk(photoItem, "corner") : "")).join("")}</div>` : ""}
          <div class="body">${paras(d.text)}</div>
          ${footStk || d.margin ? `<div class="foot v${nh % 3}" style="${footStyle}">${footStk}${d.margin ? `<p class="margin">${esc(d.margin)}</p>` : ""}</div>` : ""}
          ${folio}
        </div>`;
      }
    }
  }

  /* ---------- layout ---------- */

  let mode = null;
  let leaves = [];
  let frontIdx = [];
  let backIdx = [];
  let loc = [];
  let current = 0;
  let maxCur = 0;
  let turnZ = 100;

  function measure() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const spread = vw >= 760 && vw / vh > 0.95;
    const R = 1.42;
    const availW = vw - (spread ? 96 : 32);
    const availH = vh - (spread ? 150 : 140);
    let pw = spread ? Math.min(availW / 2, availH / R, 520) : Math.min(availW, availH / R, 480);
    pw = Math.max(220, Math.floor(pw));
    root.style.setProperty("--pw", pw + "px");
    root.style.setProperty("--ph", Math.round(pw * R) + "px");
    return spread ? "spread" : "single";
  }

  function build() {
    let pairs;
    if (mode === "spread") {
      const seq = [FIXED.cover, FIXED.endpaper, ...inner];
      if (seq.length % 2) seq.push(FIXED.blank);
      seq.push(FIXED.endpaper, FIXED.back);
      pairs = [];
      for (let i = 0; i < seq.length; i += 2) pairs.push([seq[i], seq[i + 1]]);
      loc = inner.map((p) => { const k = seq.indexOf(p); return k % 2 === 0 ? k / 2 : (k + 1) / 2; });
      maxCur = pairs.length;
    } else {
      pairs = [FIXED.cover, ...inner].map((p) => [p, FIXED.blank]);
      loc = inner.map((p, j) => j + 1);
      maxCur = pairs.length - 1;
    }
    frontIdx = pairs.map(([f]) => inner.indexOf(f));
    backIdx = pairs.map(([, b]) => inner.indexOf(b));
    bookEl.innerHTML = pairs
      .map(([f, b]) => `<div class="leaf"><div class="face front ${f.kind}">${render(f)}</div><div class="face back ${b.kind}">${render(b)}</div></div>`)
      .join("");
    leaves = Array.from(bookEl.children);
    wrap.classList.toggle("spread", mode === "spread");
    wrap.classList.toggle("single", mode === "single");
    markOverflow();
  }

  function markOverflow() {
    bookEl.querySelectorAll(".body, .letter-text").forEach((el) => {
      el.classList.toggle("overflows", el.scrollHeight > el.clientHeight + 2);
    });
  }

  const zOf = (i) => (leaves[i].classList.contains("flipped") ? i + 1 : leaves.length - i);

  function visible() {
    if (mode === "spread") return [current > 0 ? backIdx[current - 1] : -1, current < leaves.length ? frontIdx[current] : -1];
    return [frontIdx[current]];
  }

  /* ---------- turning ---------- */

  function turn(i) {
    const L = leaves[i];
    if (!L) return;
    const shouldFlip = i < current;
    if (L.classList.contains("flipped") === shouldFlip) return;
    L.style.zIndex = String(++turnZ);
    L.classList.add("turning");
    L.classList.toggle("flipped", shouldFlip);
    rustle();
    clearTimeout(L._t);
    L._t = setTimeout(() => {
      L.classList.remove("turning");
      L.style.zIndex = String(zOf(i));
    }, DUR() + 60);
  }

  function go(target, instant) {
    target = Math.max(0, Math.min(maxCur, target));
    if (target === current && !instant) return;
    if (instant) {
      current = target;
      wrap.classList.add("no-anim");
      leaves.forEach((L, i) => {
        clearTimeout(L._t);
        L.classList.remove("turning");
        L.classList.toggle("flipped", i < current);
        L.style.zIndex = String(zOf(i));
      });
      void wrap.offsetWidth;
      requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.remove("no-anim")));
    } else {
      const forward = target > current;
      const order = [];
      if (forward) for (let i = current; i < target; i++) order.push(i);
      else for (let i = current - 1; i >= target; i--) order.push(i);
      current = target;
      const gap = order.length > 1 && DUR() ? Math.min(110, 800 / order.length) : 0;
      order.forEach((i, k) => (gap ? setTimeout(() => turn(i), k * gap) : turn(i)));
    }
    update();
  }

  function update() {
    const spread = mode === "spread";
    wrap.classList.toggle("closed-front", spread && current === 0);
    wrap.classList.toggle("closed-back", spread && current === leaves.length);
    wrap.classList.toggle("has-left", spread && current > 0);
    wrap.classList.toggle("has-right", current < leaves.length);
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current >= maxCur;
    whereEl.textContent = label();
    leaves.forEach((L, i) => {
      const vis = spread ? i === current || i === current - 1 : i === current;
      L.inert = !vis;
      L.setAttribute("aria-hidden", String(!vis));
    });
    const v = visible().filter((i) => i >= 0);
    if (current > 0 && v.length) store.set("page", String(v[v.length - 1]));
    showHint();
    syncVideos();
  }

  function label() {
    if (current === 0) return "cover";
    if (mode === "spread" && current === leaves.length) return "back cover";
    const nums = visible().filter((i) => i >= 0).map((i) => i + 1);
    const total = inner.length;
    if (!nums.length) return "the end";
    return nums.length === 2 ? `pages ${nums[0]}–${nums[1]} of ${total}` : `page ${nums[0]} of ${total}`;
  }

  function showHint() {
    if (current !== 0) { hintEl.classList.add("gone"); return; }
    hintEl.classList.remove("gone");
    const open = canHover.matches ? "click the cover to open" : "tap the cover to open";
    const saved = parseInt(store.get("page"), 10);
    if (saved > 1 && saved < inner.length - 1) {
      hintEl.innerHTML = `${open}, or <button type="button" class="text-btn inline" data-resume="${saved}">pick up on page ${saved + 1}</button>`;
    } else {
      hintEl.textContent = open;
    }
  }

  /* ---------- sound ---------- */

  let soundOn = store.get("sound") !== "off";
  let audio = null;
  let lastSound = 0;
  function syncSound() {
    soundBtn.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/>${
      soundOn ? '<path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.5a7.6 7.6 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>'
    }</svg>`;
    soundBtn.setAttribute("aria-label", "page sounds");
    soundBtn.setAttribute("aria-pressed", String(soundOn));
    soundBtn.title = soundOn ? "page sounds on" : "page sounds off";
  }
  function rustle() {
    if (!soundOn || !DUR()) return;
    const now = performance.now();
    if (now - lastSound < 80) return;
    lastSound = now;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const len = 0.32;
      const buf = audio.createBuffer(1, Math.floor(audio.sampleRate * len), audio.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / data.length;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.2) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 2.2)));
      }
      const src = audio.createBufferSource();
      src.buffer = buf;
      const f = audio.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = 1500 + Math.random() * 1200;
      f.Q.value = 0.6;
      const g = audio.createGain();
      g.gain.value = 0.16;
      src.connect(f).connect(g).connect(audio.destination);
      src.start();
    } catch (e) { /* no audio, no problem */ }
  }

  /* ---------- lightbox ---------- */

  let lastFocus = null;
  const lbVideo = lightbox.querySelector("video");
  function openLightbox(btn) {
    if (btn.closest(".snap").classList.contains("is-missing")) return;
    lastFocus = btn;
    const vid = Boolean(btn.dataset.video);
    lbImg.hidden = vid;
    lbVideo.hidden = !vid;
    if (vid) {
      lbVideo.src = btn.dataset.src;
      const p = lbVideo.play();
      if (p && p.catch) p.catch(() => {});
    } else {
      lbImg.src = btn.dataset.src;
      lbImg.alt = (btn.querySelector("img") || {}).alt || "";
    }
    lbCap.textContent = btn.dataset.cap || "";
    lbCap.hidden = !btn.dataset.cap;
    lightbox.hidden = false;
    syncVideos();
    lbClose.focus();
  }
  function closeLightbox() {
    lightbox.hidden = true;
    lbImg.removeAttribute("src");
    lbVideo.pause();
    lbVideo.removeAttribute("src");
    lbVideo.load();
    syncVideos();
    if (lastFocus) lastFocus.focus();
  }

  /* clips on the open pages play silently on a loop; everything else stays paused */
  function syncVideos() {
    leaves.forEach((L) => {
      L.querySelectorAll(".snap video").forEach((v) => {
        if (!L.inert && lightbox.hidden && !reduceMotion.matches && !v.closest(".is-missing")) {
          const p = v.play();
          if (p && p.catch) p.catch(() => {});
        } else {
          v.pause();
        }
      });
    });
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) bookEl.querySelectorAll("video").forEach((v) => v.pause());
    else syncVideos();
  });

  /* ---------- events ---------- */

  document.addEventListener("error", (e) => {
    if ((e.target.tagName === "IMG" || e.target.tagName === "VIDEO") && e.target.closest(".snap")) e.target.closest(".snap").classList.add("is-missing");
  }, true);

  let suppressClick = false;
  bookEl.addEventListener("click", (e) => {
    if (suppressClick) return;
    const goto = e.target.closest("[data-goto]");
    if (goto) { go(loc[+goto.dataset.goto]); return; }
    const sb = e.target.closest(".snap-btn");
    if (sb) { openLightbox(sb); return; }
    if (String(window.getSelection ? window.getSelection() : "").length) return;
    const L = e.target.closest(".leaf");
    if (!L) return;
    if (mode === "spread") {
      go(L.classList.contains("flipped") ? current - 1 : current + 1);
    } else {
      const r = bookEl.getBoundingClientRect();
      go(e.clientX - r.left < r.width * 0.28 && current > 0 ? current - 1 : current + 1);
    }
  });

  let sx = 0, sy = 0, tracking = false;
  stage.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    tracking = true; sx = e.clientX; sy = e.clientY;
  });
  stage.addEventListener("pointerup", (e) => {
    if (!tracking) return;
    tracking = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      suppressClick = true;
      setTimeout(() => (suppressClick = false), 350);
      go(dx < 0 ? current + 1 : current - 1);
    }
  });
  stage.addEventListener("pointercancel", () => (tracking = false));

  prevBtn.addEventListener("click", () => go(current - 1));
  nextBtn.addEventListener("click", () => go(current + 1));
  contentsBtn.addEventListener("click", () => go(loc[1]));
  soundBtn.addEventListener("click", () => { soundOn = !soundOn; store.set("sound", soundOn ? "on" : "off"); syncSound(); });
  hintEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-resume]");
    if (b) go(loc[+b.dataset.resume]);
  });
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox || e.target.closest(".close")) closeLightbox(); });

  window.addEventListener("keydown", (e) => {
    if (!lightbox.hidden) { if (e.key === "Escape") closeLightbox(); return; }
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    switch (e.key) {
      case "ArrowRight": case "PageDown": go(current + 1); break;
      case "ArrowLeft": case "PageUp": go(current - 1); break;
      case "Home": go(0); break;
      case "End": go(maxCur); break;
      default: return;
    }
    e.preventDefault();
  });

  let rz = 0;
  function relayout() {
    if (!inner.length) return;
    const m = measure();
    if (m !== mode) {
      const v = mode ? visible().filter((i) => i >= 0)[0] : undefined;
      const atCover = current === 0;
      mode = m;
      build();
      go(atCover || v === undefined ? 0 : loc[v], true);
    } else {
      markOverflow();
    }
  }
  window.addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(relayout); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(markOverflow);

  syncSound();

  /* wait for the fonts so pages are measured with the real type (give up after 2.5s, e.g. offline) */
  const fontsReady = document.fonts && document.fonts.load
    ? Promise.all(['1em "Nanum Pen Script"', '1em "EB Garamond"', 'italic 1em "EB Garamond"', '500 1em "EB Garamond"'].map((f) => document.fonts.load(f).catch(() => {})))
    : Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 2500))]).then(() => {
    inner = buildInner();
    relayout();
  });
})();
