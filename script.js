(() => {
// Isi daftar ini dengan foto Anda. Kosong = slot bertanda.
// Contoh: {src:"img/karya-01.webp", alt:"Prosesi adat", cat:"adat", ig:"https://www.instagram.com/p/..."}
const FOTOGRAFER = "";  // foto fotografer untuk bagian Tentang, contoh "img/fotografer.webp" (rasio 4:5)
const HERO = [];   // 4-6 foto terbaik: {src, alt}
const KARYA = [];  // cat: "adat" | "studio" | "outdoor"
const FAQ = [
  "Berapa lama hasil foto selesai?","Apakah perlu uang muka dan berapa?","Apakah melayani luar kota?",
  "Berapa fotografer dalam satu paket?","Apakah file asli diberikan?","Bagaimana jika cuaca buruk saat sesi outdoor?",
  "Bagaimana hak pakai foto setelah diserahkan?"
];
const CATS = {adat:"Pernikahan adat Batak", studio:"Studio", outdoor:"Outdoor"};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ph = (t, s) => `<div class="ph"><b>${t}</b><span>${s || "Slot foto kosong"}</span></div>`;

/* Tema */
const root = document.documentElement, tb = $("#theme");
const topEl = $("#top"), dockEl = $(".dock");
const storyEl = $("#story"), mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
let prog = 0, sp = 0, readStory = null, measure = () => {};
const navState = r => {
  const inside = !mqReduce.matches && !storyEl.classList.contains("plain") && r.top < -40 && r.bottom > innerHeight * .6;
  topEl.classList.toggle("away", inside); dockEl.classList.toggle("away", inside); topEl.toggleAttribute("inert", inside); dockEl.toggleAttribute("inert", inside); topEl.classList.toggle("solid", scrollY > 40 && !inside);
};
let queued = false;
const onScroll = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; const r = storyEl.getBoundingClientRect(); if (readStory) readStory(r); navState(r); }); };
addEventListener("scroll", onScroll, {passive: true}); addEventListener("resize", () => { measure(); onScroll(); });
try { const t = localStorage.getItem("tema"); if (t) root.dataset.theme = t; } catch (e) {}
tb.onclick = () => {
  const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  const apply = () => {
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("tema", root.dataset.theme); } catch (e) {}
  };
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  document.startViewTransition(apply).ready.then(() => root.animate(
    {clipPath: ["polygon(-25% 0,-25% 0,-45% 100%,-45% 100%)", "polygon(-25% 0,125% 0,105% 100%,-45% 100%)"]},
    {duration: 650, easing: "cubic-bezier(.7,0,.2,1)", pseudoElement: "::view-transition-new(root)"}
  ));
};

/* Hero: animasi bidikan kamera. Jika HERO diisi, tampil galeri foto. */
const frame = $("#hero-frame"), bars = $("#bars"), cam = $(".cam", frame), cnt = $("#cnt");
if (HERO.length) {
  $("#story").classList.add("plain"); cam.remove(); $(".rd", frame).remove(); $(".rumah", frame)?.remove(); $(".explore")?.remove(); frame.classList.add("frame", "cut"); frame.setAttribute("aria-label", "Foto pilihan");
const slides = HERO;
let cur = 0, timer, paused = false;
slides.forEach((s, i) => {
  const d = document.createElement("div"); d.className = "sl";
  d.innerHTML = s.src ? `<img src="${s.src}" alt="${s.alt || ""}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>` : ph(s.ph);
  frame.insertBefore(d, bars);
  const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", `Foto ${i + 1}`); b.innerHTML = "<i></i>";
  b.onclick = () => go(i); bars.append(b);
});
function go(i) {
  cur = i;
  $$(".sl", frame).forEach((e, k) => e.classList.toggle("on", k === i));
  $$("button", bars).forEach((e, k) => { e.className = k < i ? "done" : ""; });
  void bars.offsetWidth; $$("button", bars)[i].classList.add("on");
  clearTimeout(timer); if (!paused && slides.length > 1) timer = setTimeout(() => go((i + 1) % slides.length), 6000);
}
const hold = v => { paused = v; v ? clearTimeout(timer) : go(cur); };
frame.onmouseenter = () => hold(true); frame.onmouseleave = () => hold(false);
document.addEventListener("visibilitychange", () => hold(document.hidden));
go(0);
}


/* Adegan sinematik: 7 bab mengikuti gulir */
const N = 6;
if (!HERO.length) {
  const chaps = [$(".hero-copy"), $(".c2"), $(".c3"), $(".c5"), $(".c6"), $(".c7")], dots = $$(".rail i"), cn = $("#cn"),
    names = ["01 · Prosesi", "02 · Detail", "03 · Cahaya", "04 · Karya", "05 · Layanan", "06 · Paket"], strip = $("#grid"), wrap = $(".strip-wrap");
  let cur = -1;
  let maxShift = 0;
  measure = () => { maxShift = Math.max(0, strip.scrollWidth - wrap.clientWidth); };
  readStory = r => { prog = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    const i = Math.min(N - 1, Math.floor(prog * N));
    if (i !== cur) { cur = i; chaps.forEach((e, k) => { e.classList.toggle("on", k === i); e.toggleAttribute("inert", k !== i); }); dots.forEach((e, k) => e.classList.toggle("on", k === i)); cn.textContent = names[i]; }
    strip.style.transform = "translateX(" + (-Math.min(1, Math.max(0, prog * N - 3)) * maxShift).toFixed(1) + "px)"; };
  measure(); onScroll();
}

/* Karya */
const items = KARYA.length ? KARYA : ["adat","adat","adat","studio","studio","outdoor","outdoor","adat"].map((c, i) => ({cat: c, ph: `Foto ${CATS[c]} ${i + 1}`}));
const grid = $("#grid");
function render(f) {
  const list = items.filter(x => f === "all" || x.cat === f);
  grid.innerHTML = ""; grid.classList.toggle("mix", f === "all");
  list.forEach((x, i) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "it cut";
    b.setAttribute("aria-label", x.alt || x.ph || "Buka foto");
    b.innerHTML = x.src ? `<img src="${x.src}" alt="${x.alt || ""}" loading="lazy" width="800" height="1000">` : ph(x.ph, CATS[x.cat]);
    b.onclick = () => openLb(list, i); grid.append(b);
  });
  measure();
}
$$(".filters button").forEach(b => b.onclick = () => {
  $$(".filters button").forEach(e => e.classList.toggle("on", e === b)); render(b.dataset.f);
});
render("all"); if (document.fonts) document.fonts.ready.then(() => { measure(); onScroll(); }); addEventListener("load", () => { measure(); onScroll(); });


/* Tautan ke bab di dalam adegan */
document.addEventListener("click", e => {
  const a = e.target.closest('a[href="#karya"], a[href="#layanan"], a[href="#paket"]');
  if (!a || !storyEl || storyEl.classList.contains("plain") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  e.preventDefault(); const span = storyEl.offsetHeight - innerHeight, i = {"#karya": 3, "#layanan": 4, "#paket": 5}[a.getAttribute("href")];
  scrollTo({top: storyEl.getBoundingClientRect().top + scrollY + span * (i + .5) / N, behavior: "smooth"});
});

/* Lightbox */
const lb = $("#lb"), li = $("#lb-img"); let L = [], k = 0, back;
function show() { const x = L[k]; li.innerHTML = x.src ? `<img src="${x.src}" alt="${x.alt || ""}">` : ph(x.ph, CATS[x.cat]); }
function openLb(list, i) { L = list; k = i; back = document.activeElement; show(); lb.hidden = false; $(".lb-x").focus(); }
function closeLb() { lb.hidden = true; back && back.focus(); }
const step = d => { k = (k + d + L.length) % L.length; show(); };
$(".lb-x").onclick = closeLb; $(".lb-p").onclick = () => step(-1); $(".lb-n").onclick = () => step(1);
lb.onclick = e => { if (e.target === lb) closeLb(); };
document.addEventListener("keydown", e => {
  if (lb.hidden) return;
  if (e.key === "Escape") closeLb(); if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1);
});
let sx; lb.ontouchstart = e => sx = e.touches[0].clientX;
lb.ontouchend = e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) step(d > 0 ? -1 : 1); };

/* FAQ: jawaban diisi pemilik */
$("#faq").innerHTML = FAQ.map(q => `<details><summary>${q}</summary><p><em class="slot">[jawaban dari pemilik]</em></p></details>`).join("");

/* Foto fotografer */
if (FOTOGRAFER) $("#about-photo").innerHTML = `<img src="${FOTOGRAFER}" alt="Fotografer Crist Photo" width="800" height="1000" loading="lazy">`;

/* Formulir -> WhatsApp */
$("#form").onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target), n = (f.get("nama") || "").trim();
  $("#err").hidden = !!n; if (!n) return;
  const tgl = f.get("tanggal") ? (([y, m, d]) => new Date(y, m - 1, d).toLocaleDateString("id-ID", {day: "numeric", month: "long", year: "numeric"}))(f.get("tanggal").split("-").map(Number)) : "";
  let t = `Halo Crist Photo, saya ${n}. Saya ingin memesan ${f.get("jenis")}` + (tgl ? ` pada ${tgl}` : "") + (f.get("lokasi").trim() ? ` di ${f.get("lokasi").trim()}` : "") + ".";
  if (f.get("pesan").trim()) t += " " + f.get("pesan").trim();
  window.open("https://wa.me/6285216356655?text=" + encodeURIComponent(t), "_blank", "noopener");
};

/* Penanda menu aktif */
const links = $$(".tabs a, .dock a, .kt"), io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
}), {rootMargin: "-40% 0px -55% 0px"});
["atas", "kontak"].forEach(id => $("#" + id) && io.observe($("#" + id)));

const LOGO_TEX = "data:image/webp;base64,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";
/* Kamera DSLR 3D (three.js). Jika gagal, animasi 2D tetap tampil. */
function start3d() {
  const cv = $("#cam3d"); if (!cv || !window.THREE) return;
  const T = THREE; let r;
  try { r = new T.WebGLRenderer({canvas: cv, alpha: true, antialias: true}); } catch (e) { return; }
  let pr = Math.min(devicePixelRatio, 1.5); r.setPixelRatio(pr);
  const stage = $("#hero-frame"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = new T.Scene(), cam3 = new T.PerspectiveCamera(32, 1, .1, 60);
  cam3.position.set(0, 1.2, 9.4); cam3.lookAt(0, .8, .9);
  const amb = new T.AmbientLight(0xffffff, .8); scene.add(amb);
  const key = new T.DirectionalLight(0xffffff, .9); key.position.set(4, 6, 8); scene.add(key);
  const rim = new T.DirectionalLight(0xffffff, .4); rim.position.set(-6, 2, -3); scene.add(rim);
  const warm = new T.PointLight(0xffb36b, 0, 40); warm.position.set(3.5, 2.5, 6); scene.add(warm);
  const glowEl = $(".glow"), mqStack = matchMedia("(max-aspect-ratio: 23/20), (max-width: 699px)"); let glowO = .3, gO = -1, gX = -99;
  const setGlow = (o, x) => { o = Math.round(o * 200) / 200; x = Math.round(x * 5) / 5; if (o !== gO) { gO = o; glowEl.style.opacity = o; } if (x !== gX) { gX = x; glowEl.style.transform = "translate3d(" + x + "%,0,0)"; } };
  const ss = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const POSE_W = [[2.7, -.1, 0, -.25, .6], [-3.0, -.1, .35, .3, .35], [2.5, .9, 1, -.12, .05], [-4.3, .2, -.6, .35, .3], [3.4, .2, -.2, -.3, .3], [-4.4, .2, -.6, .3, .3]];
  const POSE_N = [[0, .3, 0, 0, .6], [0, .3, 0, 0, .35], [0, .36, 1, 0, .05], [0, .24, -.75, 0, .3], [0, .24, -.75, 0, .3], [0, .24, -.9, 0, .3]];
  let camZ = 11.8, dEnd = 9;
  const setDay = d => { const lvl = ss(d * 1.1); warm.intensity = .15 + 1.8 * lvl; glowO = .18 + .75 * lvl; };
  const rig = new T.Group(), cm = new T.Group(); scene.add(rig); rig.add(cm);
  /* ===== Model DSLR: material PBR, bodi membulat, lensa berlapis, tali ulos ===== */
  let envT = null;
  try {
    const ec = document.createElement("canvas"); ec.width = 512; ec.height = 256; const ex = ec.getContext("2d");
    const eg = ex.createLinearGradient(0, 0, 0, 256); eg.addColorStop(0, "#9aa4b1"); eg.addColorStop(.45, "#30333a"); eg.addColorStop(1, "#0b0c0e");
    ex.fillStyle = eg; ex.fillRect(0, 0, 512, 256);
    [["#ffffff", 60, 34, 120, 58], ["#ffd9b0", 330, 62, 84, 42], ["#cfe0ff", 236, 14, 56, 26], ["#ffffff", 440, 96, 36, 74], ["#bcd0ff", 150, 120, 60, 24]].forEach(b => { ex.fillStyle = b[0]; ex.fillRect(b[1], b[2], b[3], b[4]); });
    const et = new T.CanvasTexture(ec); et.mapping = T.EquirectangularReflectionMapping;
    const pm = new T.PMREMGenerator(r); envT = pm.fromEquirectangular(et).texture; et.dispose(); pm.dispose();
  } catch (e) { envT = null; }
  if (envT) amb.intensity = .3;
  const M = (o, ei = 1) => { const m = new T.MeshStandardMaterial(o); if (envT) { m.envMap = envT; m.envMapIntensity = ei; } return m; };
  const cnv = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
  const leatherB = cnv(256, 256, (x, w, h) => { x.fillStyle = "#808080"; x.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const v = 90 + Math.random() * 90 | 0; x.fillStyle = "rgb(" + v + "," + v + "," + v + ")"; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 1.6, 0, 7); x.fill(); } });
  leatherB.repeat.set(2, 2);
  const ribB = cnv(128, 8, (x, w, h) => { for (let i = 0; i < w; i++) { const v = 128 + 120 * Math.sin(i / w * Math.PI * 2 * 16) | 0; x.fillStyle = "rgb(" + v + "," + v + "," + v + ")"; x.fillRect(i, 0, 1, h); } });
  ribB.repeat.set(6, 1);
  const lensTex = cnv(512, 512, (x, w) => { const c = w / 2, g = x.createRadialGradient(c, c, 0, c, c, c);
    g.addColorStop(0, "#020308"); g.addColorStop(.45, "#070b16"); g.addColorStop(.8, "#0d1626"); g.addColorStop(1, "#05070c");
    x.fillStyle = g; x.beginPath(); x.arc(c, c, c, 0, 7); x.fill();
    [[.93, "#2b3b57", 7], [.84, "#4b2a7a", 5], [.74, "#14604a", 4], [.62, "#1f4a8a", 3], [.5, "#2a2f3a", 2]].forEach(a => { x.strokeStyle = a[1]; x.lineWidth = a[2]; x.beginPath(); x.arc(c, c, c * a[0], 0, 7); x.stroke(); });
    x.fillStyle = "rgba(255,255,255,.14)"; x.beginPath(); x.ellipse(c * .62, c * .5, c * .22, c * .06, -.6, 0, 7); x.fill(); });
  const ringTex = cnv(512, 512, (x, w, h) => { x.fillStyle = "#34363a"; x.fillRect(0, 0, w, h); x.fillStyle = "#e8e7e1"; x.font = "700 27px Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    const s = "CRIST PHOTO \u00b7 35mm 1:1.8 \u00b7 \u00d867 \u00b7 "; for (let i = 0; i < s.length; i++) { const a = -Math.PI / 2 + (i + .5) / s.length * Math.PI * 2; x.save(); x.translate(256 + Math.cos(a) * 232, 256 + Math.sin(a) * 232); x.rotate(a + Math.PI / 2); x.fillText(s[i], 0, 0); x.restore(); } });
  const dialTop = cnv(128, 128, (x, w) => { x.fillStyle = "#1a1a1a"; x.fillRect(0, 0, w, w); x.fillStyle = "#e8e7e1"; x.font = "700 15px Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    ["M", "Av", "Tv", "P", "A+", "S", "C", "B"].forEach((s, i, L) => { const a = i / L.length * Math.PI * 2; x.save(); x.translate(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); x.rotate(a + Math.PI / 2); x.fillText(s, 0, 0); x.restore(); });
    x.strokeStyle = "#c2410c"; x.lineWidth = 4; x.beginPath(); x.moveTo(64, 64); x.lineTo(64, 8); x.stroke(); });
  const lcdTex = cnv(256, 128, (x, w, h) => { x.fillStyle = "#0a1410"; x.fillRect(0, 0, w, h); x.fillStyle = "#9dffc8"; x.font = "700 38px monospace"; x.textBaseline = "middle"; x.fillText("1/250", 14, 38); x.fillText("F2.8", 150, 38); x.font = "700 26px monospace"; x.fillText("ISO 100", 14, 92); x.fillText("[\u25a0\u25a0\u25a0]", 150, 92); });
  const badgeTex = cnv(256, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = "#e8e7e1"; x.font = "700 34px Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("C R I S T", w / 2, h / 2); });
  const ulos = () => cnv(256, 64, (x, w, h) => {
    x.fillStyle = "#151413"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#f4f3ee"; x.fillRect(0, 3, w, 3); x.fillRect(0, h - 6, w, 3);
    x.fillStyle = "#b3261e"; x.fillRect(0, 9, w, 6); x.fillRect(0, h - 15, w, 6);
    x.fillStyle = "#d9a441"; x.fillRect(0, 17, w, 2); x.fillRect(0, h - 19, w, 2);
    x.fillStyle = "#c2410c"; x.fillRect(0, 21, w, h - 42);
    for (let i = 0; i < w; i += 32) { x.fillStyle = "#f4f3ee"; x.beginPath(); x.moveTo(i + 16, 22); x.lineTo(i + 28, 32); x.lineTo(i + 16, 42); x.lineTo(i + 4, 32); x.fill(); x.fillStyle = "#151413"; x.beginPath(); x.moveTo(i + 16, 27); x.lineTo(i + 22, 32); x.lineTo(i + 16, 37); x.lineTo(i + 10, 32); x.fill(); }
  });

  const body = M({roughness: .55, metalness: .1}, .5), trim = M({roughness: .42, metalness: .4}, .9), irisM = M({roughness: .5, metalness: .3}, .8),
        rubber = M({color: 0x141414, roughness: .85, metalness: 0, bumpMap: leatherB, bumpScale: .8}, .35),
        ribbed = M({color: 0x151515, roughness: .8, bumpMap: ribB, bumpScale: 2.5}, .35),
        metal = M({color: 0xc9ccd2, roughness: .22, metalness: 1}, 1.2),
        orange = M({color: 0xb83a0a, roughness: .5, metalness: .1, emissive: 0x1c0802}, .45),
        black = M({color: 0x050506, roughness: .6, metalness: .2}, .4),
        glass = M({map: lensTex, roughness: .12, metalness: .5, emissive: 0xffffff, emissiveIntensity: 0}, 1.4),
        domeM = new T.MeshStandardMaterial({color: 0x9fb4d0, roughness: .03, metalness: .2, transparent: true, opacity: .22, depthWrite: false});
  if (envT) { domeM.envMap = envT; domeM.envMapIntensity = 2.4; }
  const strapTex = ulos(), strapM = M({map: strapTex, roughness: .75, side: T.DoubleSide}, .4);

  let P = cm;
  const put = (g, m, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); P.add(o); return o; };
  const rr = (w, h, q) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + q, y); s.lineTo(x + w - q, y); s.quadraticCurveTo(x + w, y, x + w, y + q); s.lineTo(x + w, y + h - q); s.quadraticCurveTo(x + w, y + h, x + w - q, y + h); s.lineTo(x + q, y + h); s.quadraticCurveTo(x, y + h, x, y + h - q); s.lineTo(x, y + q); s.quadraticCurveTo(x, y, x + q, y); return s; };
  const bev = (w, h, q, d, b = .05) => { const g = new T.ExtrudeGeometry(rr(w - 2 * b, h - 2 * b, Math.max(.01, q - b)), {depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 10}); g.translate(0, 0, -(d - 2 * b) / 2); return g; };
  const cyl = (rd, h, seg = 32) => { const g = new T.CylinderGeometry(rd, rd, h, seg); g.rotateX(Math.PI / 2); return g; };
  const lat = (pts, m, seg = 64) => { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg); g.rotateX(Math.PI / 2); const o = new T.Mesh(g, m); P.add(o); return o; };
  const tube = (rO, rI, z0, z1, m, front = true) => { lat([[rO, z0], [rO, z1]], m); if (front) lat([[rO, z1], [rI, z1]], m); if (rI > 0) lat([[rI, z1], [rI, z0]], m); };

  /* bodi */
  put(bev(3.2, 1.9, .24, 1.5, .06), body, 0, 0, 0);
  put(bev(3.0, 1.7, .18, .08, .02), rubber, 0, 0, .755);
  put(bev(.58, 1.72, .26, .52, .06), rubber, -1.3, -.02, .97);
  const af = put(cyl(.05, .04, 16), orange, -1.3, .62, 1.235); af.material = M({color: 0xff8a4c, emissive: 0xff5a1a, emissiveIntensity: .5, roughness: .3}, .6);
  [[.22], [-.22]].forEach(a => put(cyl(.085, .07, 20), metal, 1.22, a[0], .83));
  const badge = put(new T.PlaneGeometry(.62, .155), new T.MeshBasicMaterial({map: badgeTex, transparent: true}), 1.0, .66, .797);
  [-1, 1].forEach(s => put(bev(.34, .22, .08, .12, .03), metal, s * 1.66, .58, -.2));

  /* prisma, hot shoe, dial, tombol */
  const ps = new T.Shape(); [[-.74, 0], [-.62, .52], [-.22, .7], [.26, .7], [.5, .44], [.62, 0]].forEach((p, i) => i ? ps.lineTo(p[0], p[1]) : ps.moveTo(p[0], p[1]));
  const pg = new T.ExtrudeGeometry(ps, {depth: .9, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 3}); pg.translate(0, 0, -.45); pg.rotateY(-Math.PI / 2);
  put(pg, body, 0, .98, -.1);
  put(new T.BoxGeometry(.42, .03, .34), metal, 0, 1.76, -.14);
  put(new T.BoxGeometry(.14, .035, .2), black, 0, 1.775, -.14);
  put(bev(.7, .1, .04, .05, .015), black, 0, 1.18, .39).rotation.x = -.8;
  const dial = put(new T.CylinderGeometry(.3, .3, .16, 40), [ribbed, new T.MeshStandardMaterial({map: dialTop, roughness: .5}), black], 1.05, 1.03, -.1);
  put(new T.CylinderGeometry(.09, .09, .05, 20), metal, 1.05, 1.13, -.1);
  put(new T.CylinderGeometry(.2, .2, .06, 32), ribbed, -1.2, .98, .25);
  const BTNY = 1.07, btn = put(new T.CylinderGeometry(.12, .12, .09, 24), orange, -1.2, BTNY, .25);
  const lcd = put(new T.PlaneGeometry(.52, .26), new T.MeshStandardMaterial({map: lcdTex, emissiveMap: lcdTex, emissive: 0xffffff, emissiveIntensity: .35, roughness: .2}), -1.0, .955, -.35); lcd.rotation.x = -Math.PI / 2;

  /* lensa */
  P = new T.Group(); P.position.set(0, -.02, 0); cm.add(P);
  tube(.93, .82, .79, .89, metal);
  lat([[.82, .89], [.82, 1.28]], trim);
  lat([[.88, 1.28], [.88, 1.78]], ribbed);
  lat([[.89, 1.78], [.89, 1.83]], orange); lat([[.89, 1.83], [.8, 1.83]], orange);
  lat([[.8, 1.83], [.8, 2.08]], trim); lat([[.8, 2.08], [.77, 2.08]], trim);
  tube(.77, .63, 2.08, 2.16, metal, false);
  put(new T.RingGeometry(.63, .77, 64), new T.MeshStandardMaterial({map: ringTex, roughness: .4, metalness: .7, envMap: envT, envMapIntensity: 1}), 0, 0, 2.162);
  lat([[.63, 2.16], [.63, 1.9]], black);
  const gl = put(new T.CircleGeometry(.63, 64), glass, 0, 0, 1.9);
  const iris = new T.Group(); iris.position.set(0, 0, 1.92); P.add(iris);
  iris.add(new T.Mesh(new T.CircleGeometry(.3, 6), irisM)); { const hole = new T.Mesh(new T.CircleGeometry(.17, 6), black); hole.position.z = .004; iris.add(hole); const bl = new T.Mesh(new T.RingGeometry(.2, .3, 6, 1), M({color: 0x6b7480, roughness: .3, metalness: .8}, 1)); bl.position.z = .003; iris.add(bl); }
  const R = 1.4, th = Math.asin(.6 / R), dg = new T.SphereGeometry(R, 48, 10, 0, Math.PI * 2, 0, th); dg.rotateX(Math.PI / 2); dg.translate(0, 0, 1.97 - R * Math.cos(th));
  put(dg, domeM, 0, 0, 0).renderOrder = 2;
  P = cm;

  /* tali ulos: pita lengkung dari lug kiri, melintas atas, ke lug kanan */
  const sp2 = []; { const seg = (a, b, n) => { for (let i = 0; i < n; i++) sp2.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); }, arc = (cx, cy, a0, a1, q, n) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n; sp2.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); } };
    seg([-1.66, .62], [-1.66, 1.85], 24); arc(-1.36, 1.85, Math.PI, Math.PI / 2, .3, 10); seg([-1.36, 2.15], [1.36, 2.15], 32); arc(1.36, 1.85, Math.PI / 2, 0, .3, 10); seg([1.66, 1.85], [1.66, .62], 24); sp2.push([1.66, .62]); }
  { const n = sp2.length, w = .3, th2 = .05, tile = 1.5, Pp = [], Nn = [], Uu = [], Ii = [], L = [0]; let acc = 0;
    for (let i = 1; i < n; i++) { acc += Math.hypot(sp2[i][0] - sp2[i - 1][0], sp2[i][1] - sp2[i - 1][1]); L.push(acc); }
    const ed = sp2.map((p, i) => { const a = sp2[Math.max(0, i - 1)], b = sp2[Math.min(n - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], m = Math.hypot(tx, ty) || 1, nx = -ty / m, ny = tx / m; return [p[0] + nx * w / 2, p[1] + ny * w / 2, p[0] - nx * w / 2, p[1] - ny * w / 2, nx, ny]; });
    const strip = (fn, nrm, flip) => { const base = Pp.length / 3; for (let i = 0; i < n; i++) { const q = fn(ed[i]); Pp.push(q[0], q[1], q[2], q[3], q[4], q[5]); const nn = nrm(ed[i]); Nn.push(nn[0], nn[1], nn[2], nn[0], nn[1], nn[2]); Uu.push(L[i] / tile, 1, L[i] / tile, 0); }
      for (let i = 0; i < n - 1; i++) { const a = base + i * 2; if (flip) Ii.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else Ii.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } };
    const h = th2 / 2;
    strip(e => [e[0], e[1], h, e[2], e[3], h], () => [0, 0, 1], false);
    strip(e => [e[0], e[1], -h, e[2], e[3], -h], () => [0, 0, -1], true);
    strip(e => [e[0], e[1], h, e[0], e[1], -h], e => [e[4], e[5], 0], false);
    strip(e => [e[2], e[3], h, e[2], e[3], -h], e => [-e[4], -e[5], 0], true);
    const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.Float32BufferAttribute(Pp, 3)); sg.setAttribute("normal", new T.Float32BufferAttribute(Nn, 3)); sg.setAttribute("uv", new T.Float32BufferAttribute(Uu, 2)); sg.setIndex(Ii);
    const sm = new T.Mesh(sg, strapM); sm.position.z = -.2; cm.add(sm); }
  put(bev(1.56, 1.0, .2, .1, .04), body, 0, 2.15, -.2);
  [[-.68, .4], [.68, .4], [-.68, -.4], [.68, -.4]].forEach(a => put(new T.SphereGeometry(.035, 12, 8), metal, a[0], 2.15 + a[1], -.14));
  const logoM = new T.MeshBasicMaterial({transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2});
  const lp = new T.Mesh(new T.PlaneGeometry(1.4, .7), logoM); lp.position.set(0, 2.15, -.147); lp.visible = false; cm.add(lp);
  const li = new Image(); let texW, texD;
  const mkTex = col => { const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const x = c.getContext("2d");
    const s = Math.min(1024 / li.width, 512 / li.height), w = li.width * s, h = li.height * s;
    x.drawImage(li, (1024 - w) / 2, (512 - h) / 2, w, h); x.globalCompositeOperation = "source-in"; x.fillStyle = col; x.fillRect(0, 0, 1024, 512);
    const t = new T.CanvasTexture(c); t.anisotropy = r.capabilities.getMaxAnisotropy(); return t; };
  li.onload = () => { texW = mkTex("#f4f3ee"); texD = mkTex("#111111"); lp.visible = true; pal(); };
  li.src = LOGO_TEX;
  const pal = () => {
    const d = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    body.color.set(d ? "#d3d2cc" : "#171716"); trim.color.set(d ? "#2c2c2a" : "#222221"); irisM.color.set(d ? "#aeb4bd" : "#c9ced6"); rubber.color.set(d ? "#171716" : "#0b0b0b");
    if (texW) { logoM.map = d ? texD : texW; logoM.needsUpdate = true; }
  };
  pal(); new MutationObserver(pal).observe(root, {attributes: true, attributeFilter: ["data-theme"]});
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", pal);
  const fit = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam3.aspect = w / h; cam3.position.z = Math.max(11.8, (cam3.aspect > 1.15 && h < 560) ? 15.5 : 0, 3.9 / (Math.tan(16 * Math.PI / 180) * (w / h))); camZ = cam3.position.z; dEnd = Math.max(9, 3.6 / (2 * .2867 * cam3.aspect * (cam3.aspect <= 1.15 ? .8 : 1))); cam3.position.y = 1.2; cam3.lookAt(0, .8, .9); cam3.updateProjectionMatrix(); };
  /* Ponsel: kamera dimuat di ruang kosong antara header dan teks bab aktif */
  const chapEls = [".hero-copy", ".c2", ".c3", ".c5", ".c6", ".c7"].map(q => $(q)), SCL = [.8, .8, .86, .62, .62, .62];
  let LM = [];
  const layoutM = () => {
    const ph2 = cv.clientHeight, pw = cv.clientWidth; if (!ph2 || !pw) return;
    const top = (topEl ? topEl.offsetHeight : 64) + 6;
    LM = chapEls.map((el, n) => {
      const c = el && el.firstElementChild, tt = c && c.offsetTop > 0 ? c.offsetTop : ph2 * .55;
      const avail = Math.max(90, tt - 16 - top), hMax = avail * SCL[n], wMax = pw * (n === 2 ? .74 : .56);
      const d = Math.max(6, ph2 * 3.7 / (2 * .2867 * hMax), ph2 * 3.9 / (2 * .2867 * wMax));
      const yc = top + avail / 2;
      return {d, f: yc / ph2 + .55 / (2 * .2867 * d)};
    });
  };
  const fitAll = () => { fit(); layoutM(); };
  new ResizeObserver(fitAll).observe(cv); fitAll();
  if (document.fonts) document.fonts.ready.then(layoutM); addEventListener("load", layoutM);
  stage.classList.add("has3d"); fitAll();
  window.__camRect = () => { scene.updateMatrixWorld(true); const bx = new T.Box3().setFromObject(cm), v = new T.Vector3(), rc = cv.getBoundingClientRect(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? bx.max.x : bx.min.x, i & 2 ? bx.max.y : bx.min.y, i & 4 ? bx.max.z : bx.min.z).project(cam3); const x = rc.left + (v.x + 1) / 2 * rc.width, y = rc.top + (1 - v.y) / 2 * rc.height; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return [x0, y0, x1, y1]; };
  const ptr = {x: 0, y: 0};
  addEventListener("pointermove", e => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; }, {passive: true});
  const pulse = (p, d) => p > 0 && p < d ? Math.sin(Math.PI * p / d) : 0;
  let shots = 1, last = 0, raf = 0, t0 = performance.now(), snapT, pn = 0;
  function draw(now) {
    const t = (now - t0) / 1000, dt = Math.min(.1, pn ? (now - pn) / 1000 : .016); pn = now; sp += (prog - sp) * (1 - Math.exp(-dt * 4.5)); if (Math.abs(prog - sp) < 1e-4) sp = prog; setDay(sp); const c = t % 4, p = c - 2.5, id = Math.floor((t - 2.5) / 4);
    const f = sp * N, i = Math.min(N - 1, Math.floor(f)), k = i < N - 1 ? ss((f - i - .5) / .5) : 0, wide = !mqStack.matches;
    const P = wide ? POSE_W : POSE_N, A = P[i], B = P[Math.min(N - 1, i + 1)], pz = n => A[n] + (B[n] - A[n]) * k, zEnd = camZ - 2.1 - dEnd, halfH = .2867 * camZ;
    const sc = camZ / 11.8, X = wide ? pz(0) * sc * Math.min(1, cam3.aspect / 1.6) : pz(0), zf = pz(2), Z = zf >= 0 ? zf * zEnd : zf * (wide ? 4 : camZ * .6);
    
    let Y, Zm = Z; if (wide) Y = pz(1) * sc; else if (LM.length) { const a = LM[i], b = LM[Math.min(N - 1, i + 1)], dd = a.d + (b.d - a.d) * k, ff = a.f + (b.f - a.f) * k; Zm = camZ - dd; Y = 1.2 - .4 * dd / (camZ - .9) + .1 + (.5 - ff) * 2 * .2867 * dd; } else { const cw = (i === 2 ? 1 - k : 0) + (i === 1 ? k : 0), d = camZ - Z - 2.1 * cw; Y = 1.2 - .4 * d / (camZ - .9) + .1 + (.5 - pz(1)) * 2 * .2867 * d; }
    rig.position.set(X, Y + Math.sin(t * 1.1) * .06, Zm);
    rig.rotation.y = pz(4) * Math.sin(t * .5) * (wide ? 1 : .6) + pz(3) + ptr.x * (wide ? .2 : .08); rig.rotation.x = -.1 + .05 * Math.sin(t * .7) + ptr.y * .1;
    setGlow(glowO, wide ? X / (halfH * cam3.aspect) * 45 : 0);
    btn.position.y = BTNY - .06 * pulse(p, .35); cm.position.z = -.2 * pulse(p - .02, .3);
    const s = 1 - .7 * pulse(p - .05, .3); iris.scale.set(s, s, 1);
    glass.emissiveIntensity = .75 * pulse(p - .02, .22); key.intensity = .9 + 1.3 * pulse(p - .02, .16);
    if (id !== last && id >= 0) { last = id; cnt.textContent = String(++shots).padStart(4, "0"); stage.dataset.snap = "1"; clearTimeout(snapT); snapT = setTimeout(() => delete stage.dataset.snap, 900); }
    r.render(scene, cam3);
  }
  let acc = 0, nf = 0, lastT = 0;
  const loop = now => { if (lastT) { acc += now - lastT; if (++nf === 90) { if (acc / nf > 24 && pr > 1) { pr = 1; r.setPixelRatio(1); fit(); } acc = 0; nf = 0; } } lastT = now; draw(now); raf = requestAnimationFrame(loop); };
  const go = on => { cancelAnimationFrame(raf); raf = 0; lastT = 0; if (on && !still) raf = requestAnimationFrame(loop); };
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); go(false); stage.classList.remove("has3d"); });
  cv.addEventListener("webglcontextrestored", () => { stage.classList.add("has3d"); fit(); go(true); });
  if (still) { setDay(.35); setGlow(glowO, 0); rig.rotation.set(-.1, .5, 0); r.render(scene, cam3); new ResizeObserver(() => r.render(scene, cam3)).observe(cv); return; }
  let vis = true; new IntersectionObserver(es => { vis = es[0].isIntersecting; go(vis && !document.hidden); }).observe(cv);
  document.addEventListener("visibilitychange", () => go(vis && !document.hidden));
  go(true);
}
if (window.THREE) start3d(); else addEventListener("load", start3d);
})();
