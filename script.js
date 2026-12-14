// ===== Supabase =====
// publishable (anon) түлхүүр нийтэд ил байх зориулалттай; хамгаалалтыг RLS хийнэ
// (coffee_supporters: зөвхөн select, insert зөвшөөрөгдсөн).
const SUPABASE_URL = "https://uzavnvmcyjsrumixvwby.supabase.co";
const SUPABASE_KEY = "sb_publishable_mltOVwCixxbqYXsJmTqaXQ_TvkUTIim";
const TABLE = "coffee_supporters";
const STORAGE_KEY = "coffee-supporters";
const PRICE = 5000;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let db = null;
try {
  if (window.supabase) db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
} catch (err) {
  console.warn("Supabase эхлүүлж чадсангүй:", err.message);
}

// ===== 02 Миний аялал: өгөгдөл =====
const stages = [
  { tag: "HTML", cat: "Frontend", tools: ["HTML5"], glow: "rgba(255,120,60,.25)",
    title: "Семантик бүтэц",
    learned: "div-ээр бүх юмыг ороохын оронд header, main, section, footer ашиглавал дэлгэц уншигч ч, Google ч хуудсыг ойлгодог болдгийг мэдсэн.",
    code: `<main>\n  <section id="coffee">\n    <h2>Кофе</h2>\n  </section>\n</main>` },
  { tag: "CSS", cat: "Frontend", tools: ["CSS Grid", "Flexbox"], glow: "rgba(80,160,255,.22)",
    title: "Grid ба mobile-first",
    learned: "Эхлээд утсанд 1 баганаар бичээд, дараа нь media query-ээр том дэлгэцэд багана нэмэх нь эсрэгээсээ хамаагүй хялбар.",
    code: `.grid { display: grid; }\n@media (min-width: 768px) {\n  .grid { grid-template-columns: 1fr 1fr; }\n}` },
  { tag: "JS", cat: "Frontend", tools: ["JavaScript", "DOM"], glow: "rgba(250,210,60,.2)",
    title: "DOM ба event",
    learned: "Товч дарах, форм илгээх үйлдлийг сонсож, хуудсыг дахин ачаалалгүйгээр өөрчилж болдог нь вэбийг “амьд” болгодог.",
    code: `form.addEventListener("submit", (e) => {\n  e.preventDefault();\n  li.textContent = name;\n});` },
  { tag: "JSON", cat: "Өгөгдөл", tools: ["localStorage", "JSON"], glow: "rgba(255,154,60,.22)",
    title: "localStorage-д хадгалах",
    learned: "localStorage зөвхөн текст хадгалдаг тул массивыг JSON.stringify-аар хөрвүүлж, буцааж уншихдаа JSON.parse хийх хэрэгтэй.",
    code: `localStorage.setItem("list",\n  JSON.stringify(list));\nJSON.parse(localStorage.getItem("list"));` },
  { tag: "React", cat: "React", tools: ["React", "Vite"], glow: "rgba(90,210,255,.22)",
    title: "Компонент ба state",
    learned: "UI-г жижиг компонентод хувааж, өгөгдөл өөрчлөгдөхөд React өөрөө дахин зурдаг. ISM Museum, beauty-shop хоёрыг ингэж бүтээсэн.",
    code: `const [cart, setCart] = useState([]);\nreturn cart.map(p =>\n  <Card key={p.id} {...p} />);` },
  { tag: "DB", cat: "Өгөгдөл", tools: ["Supabase", "Postgres", "Auth"], glow: "rgba(70,220,140,.2)",
    title: "Supabase: өгөгдөл ба Auth",
    learned: "Backend сервер бичихгүйгээр хүснэгт, нэвтрэлт, хадгалалтыг шууд frontend-ээс ашиглах боломжтой болсон.",
    code: `const { data, error } = await supabase\n  .from("products")\n  .select("*");` },
  { tag: "A11y", cat: "Чанар & Deploy", tools: ["ARIA", "Lighthouse"], glow: "rgba(200,120,255,.2)",
    title: "Бүх хүнд нээлттэй вэб",
    learned: "Зураг бүрт alt, input бүрт label өгөх нь жижиг ажил ч, хараа муутай хүнд сайтыг ашиглах боломжийг бүрэн өөрчилдөг.",
    code: `<label for="name">Нэр</label>\n<input id="name" required />\n<img src="cup.svg" alt="Кофены аяга" />` },
  { tag: "Git", cat: "Чанар & Deploy", tools: ["Git", "GitHub"], glow: "rgba(255,100,80,.2)",
    title: "Commit ба GitHub",
    learned: "Жижиг, утга бүхий commit-уудаар ажиллавал юу хэзээ эвдэрснийг олоход амар. Багш ч commit-ын түүхээр ажлыг шалгадаг.",
    code: `git checkout -b coffee\ngit commit -m "add donate form"\ngit log --oneline` },
  { tag: "Ship", cat: "Чанар & Deploy", tools: ["Vercel", "Env vars"], glow: "rgba(255,255,255,.14)",
    title: "GitHub → Vercel",
    learned: "Push хийх бүрт сайт автоматаар шинэчлэгддэг. Нууц түлхүүрийг кодонд биш, Environment Variables-д хадгалах ёстой.",
    code: `git push origin main\n# Vercel: Building…\n# ✓ Ready — *.vercel.app` }
];

// ===== Ангилал шүүлтүүр =====
const categories = ["Бүгд", ...new Set(stages.map((s) => s.cat))];
const filtersEl = document.getElementById("filters");
const grid = document.getElementById("work-grid");

categories.forEach((cat) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "filter-btn";
  btn.setAttribute("aria-pressed", String(cat === "Бүгд"));
  btn.textContent = cat;
  const count = document.createElement("span");
  count.className = "filter-count";
  count.textContent = cat === "Бүгд" ? stages.length : stages.filter((s) => s.cat === cat).length;
  btn.append(count);
  btn.addEventListener("click", () => {
    filtersEl.querySelectorAll(".filter-btn").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    grid.querySelectorAll(".work-item").forEach((item) => {
      item.hidden = !(cat === "Бүгд" || item.dataset.cat === cat);
    });
  });
  filtersEl.append(btn);
});

// ===== Project grid: картууд массиваас forEach-оор =====
stages.forEach((stage, i) => {
  const li = document.createElement("li");
  li.className = "work-item";
  li.dataset.cat = stage.cat;

  const card = document.createElement("button");
  card.type = "button";
  card.className = "work-card";
  card.setAttribute("aria-label", `${stage.title} — дэлгэрэнгүй нээх`);

  const thumb = document.createElement("div");
  thumb.className = "thumb";
  const index = document.createElement("span");
  index.className = "thumb-index";
  index.textContent = String(i + 1).padStart(2, "0");
  const art = document.createElement("div");
  art.className = "thumb-art";
  art.style.setProperty("--glow", stage.glow);
  const glyph = document.createElement("span");
  glyph.className = "thumb-glyph";
  glyph.textContent = stage.tag;
  art.append(glyph);
  // Hover preview: код "бичигдэж" байгаа мэт
  const preview = document.createElement("pre");
  preview.className = "thumb-code";
  preview.setAttribute("aria-hidden", "true");
  const previewText = document.createElement("span");
  const caret = document.createElement("span");
  caret.className = "caret";
  preview.append(previewText, caret);
  thumb.append(index, art, preview);

  const meta = document.createElement("div");
  meta.className = "work-meta";
  const title = document.createElement("span");
  title.className = "work-title";
  title.textContent = stage.title;
  const cat = document.createElement("span");
  cat.className = "work-cat";
  cat.textContent = stage.cat;
  meta.append(title, cat);

  card.append(thumb, meta);
  li.append(card);
  grid.append(li);

  let typer = null;
  const startTyping = () => {
    if (reduceMotion) { previewText.textContent = stage.code; return; }
    let n = 0;
    clearInterval(typer);
    typer = setInterval(() => {
      n += 2;
      previewText.textContent = stage.code.slice(0, n);
      if (n >= stage.code.length) clearInterval(typer);
    }, 18);
  };
  const stopTyping = () => { clearInterval(typer); previewText.textContent = ""; };
  card.addEventListener("mouseenter", startTyping);
  card.addEventListener("focus", startTyping);
  card.addEventListener("mouseleave", stopTyping);
  card.addEventListener("blur", stopTyping);
  card.addEventListener("click", () => openStage(i));
});

// ===== Project page (modal) =====
const stageModal = document.getElementById("stage-modal");
function openStage(i) {
  const s = stages[i];
  document.getElementById("stage-kicker").textContent = `Шат ${String(i + 1).padStart(2, "0")} · ${s.tag}`;
  document.getElementById("stage-title").textContent = s.title;
  document.getElementById("stage-cat").textContent = s.cat;
  const tools = document.getElementById("stage-tools");
  tools.replaceChildren();
  s.tools.forEach((t) => {
    const chip = document.createElement("span");
    chip.textContent = t;
    tools.append(chip);
  });
  document.getElementById("stage-learned").textContent = s.learned;
  document.getElementById("stage-code").textContent = s.code;
  stageModal.showModal();
}

// Бүх modal: close товч ба backdrop дээр дарахад хаагдана
document.querySelectorAll("dialog.modal").forEach((dlg) => {
  dlg.querySelector("[data-close]").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
});

// ===== Showreel modal =====
const reel = document.getElementById("reel");
const reelTag = document.getElementById("reel-tag");
const reelTitle = document.getElementById("reel-title-text");
const reelCode = document.getElementById("reel-code");
const reelBar = document.getElementById("reel-bar");
const reelToggle = document.getElementById("reel-toggle");
const reelNext = document.getElementById("reel-next");
const reelPrev = document.getElementById("reel-prev");
const SLIDE_MS = 4000;
let reelIndex = 0, reelStart = 0, reelPlaying = false, rafId = 0;

function showSlide(i) {
  reelIndex = (i + stages.length) % stages.length;
  const s = stages[reelIndex];
  reelTag.textContent = `${String(reelIndex + 1).padStart(2, "0")} / ${stages.length} · ${s.cat}`;
  reelTitle.textContent = s.title;
  reelCode.textContent = s.code;
  reelStart = performance.now();
  reelBar.style.width = "0";
}
function tick(now) {
  if (!reelPlaying) return;
  const p = Math.min((now - reelStart) / SLIDE_MS, 1);
  reelBar.style.width = (p * 100) + "%";
  if (p >= 1) showSlide(reelIndex + 1);
  rafId = requestAnimationFrame(tick);
}
function playReel() {
  reelPlaying = true;
  reelToggle.textContent = "Түр зогсоох";
  reelStart = performance.now();
  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(tick);
}
function pauseReel() {
  reelPlaying = false;
  reelToggle.textContent = "Тоглуулах";
  cancelAnimationFrame(rafId);
}
document.getElementById("reel-open").addEventListener("click", () => {
  showSlide(0);
  reel.showModal();
  if (reduceMotion) pauseReel(); else playReel();   // нээхэд autoplay
});
reelToggle.addEventListener("click", () => (reelPlaying ? pauseReel() : playReel()));
reelNext.addEventListener("click", () => showSlide(reelIndex + 1));
reelPrev.addEventListener("click", () => showSlide(reelIndex - 1));
reel.addEventListener("close", pauseReel);
reel.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") showSlide(reelIndex + 1);
  if (e.key === "ArrowLeft") showSlide(reelIndex - 1);
});

// ===== 3D viewer: зочин "3D-ээр харах" дарсны дараа л ачаална =====
const hero = document.getElementById("top");
const stageEl = document.getElementById("hero-stage");
const posterEl = document.getElementById("hero-poster");
const viewerUi = document.getElementById("viewer-ui");
const viewerStatus = document.getElementById("viewer-status");
const viewerOpen = document.getElementById("viewer-open");
let viewer = null;

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch { return false; }
}
function closeViewer(message) {
  if (viewer) { viewer.dispose(); viewer = null; }
  hero.classList.remove("is-3d");
  posterEl.hidden = false;
  viewerUi.hidden = true;
  viewerOpen.hidden = false;
  viewerOpen.disabled = false;
  viewerStatus.textContent = message || "";
}
viewerOpen.addEventListener("click", async () => {
  if (!hasWebGL()) {
    viewerStatus.textContent = "Таны төхөөрөмж WebGL дэмжихгүй байна. Зургаар нь үзүүлж байна.";
    return;
  }
  viewerOpen.disabled = true;
  viewerStatus.textContent = "3D ачаалж байна…";
  try {
    const { mountViewer } = await import("./viewer.js");
    viewer = mountViewer(stageEl, {
      reduceMotion,
      onContextLost: () => closeViewer("3D түр тасарлаа. Зургаар нь үзүүлж байна.")
    });
    hero.classList.add("is-3d");
    posterEl.hidden = true;
    viewerUi.hidden = false;
    viewerOpen.hidden = true;
    viewerStatus.textContent = "3D горим: аягыг чирж эргүүлнэ үү.";
    viewer.canvas.focus({ preventScroll: true });
  } catch (err) {
    console.warn("3D ачаалж чадсангүй:", err.message);
    closeViewer("3D ачаалж чадсангүй. Зургаар нь үзүүлж байна.");
  }
});
document.getElementById("viewer-reset").addEventListener("click", () => viewer && viewer.reset());
document.getElementById("viewer-close").addEventListener("click", () => { closeViewer(""); viewerOpen.focus(); });

// ===== 05 Кофе хандив =====
const form = document.getElementById("coffee-form");
const cupButtons = document.querySelectorAll(".cup-btn");
const nameInput = document.getElementById("donor-name");
const msgInput = document.getElementById("donor-message");
const nameError = document.getElementById("name-error");
const donateBtn = document.getElementById("donate-btn");
const donateAmount = document.getElementById("donate-amount");
const thanks = document.getElementById("thanks");
const listEl = document.getElementById("supporters");
const emptyEl = document.getElementById("empty");
const totalEl = document.getElementById("total");
const syncEl = document.getElementById("sync-status");

const fmt = (n) => n.toLocaleString("en-US") + "₮";
let selectedCups = 1;
let supporters = loadLocal();

function loadLocal() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
}
function saveLocal() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(supporters)); } catch { /* private mode */ }
}

cupButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedCups = Number(btn.dataset.cups);
    cupButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    donateAmount.textContent = fmt(selectedCups * PRICE);
  });
});

function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "дөнгөж сая";
  if (diff < 3600) return Math.floor(diff / 60) + " минутын өмнө";
  if (diff < 86400) return Math.floor(diff / 3600) + " цагийн өмнө";
  return new Date(iso).toLocaleDateString("mn-MN");
}

function render(newId) {
  listEl.replaceChildren();
  supporters.forEach((s) => {
    const li = document.createElement("li");
    li.className = "supporter" + (s.id === newId ? " is-new" : "");
    const avatar = document.createElement("span");
    avatar.className = "avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = s.name.trim().charAt(0).toUpperCase();

    const main = document.createElement("div");
    main.className = "supporter-main";
    const line = document.createElement("div");
    line.className = "supporter-line";
    const name = document.createElement("span");
    name.className = "supporter-name";
    name.textContent = s.name;                 // textContent — innerHTML биш
    const amount = document.createElement("span");
    amount.className = "supporter-amount";
    amount.textContent = fmt(s.amount);
    line.append(name, amount);
    const meta = document.createElement("div");
    meta.className = "supporter-meta";
    meta.textContent = `${s.cups} кофе · ${timeAgo(s.created_at)}`;
    main.append(line, meta);
    if (s.message) {
      const msg = document.createElement("p");
      msg.className = "supporter-msg";
      msg.textContent = s.message;             // textContent — innerHTML биш
      main.append(msg);
    }
    li.append(avatar, main);
    listEl.append(li);
  });
  emptyEl.hidden = supporters.length > 0;
  const cups = supporters.reduce((sum, s) => sum + s.cups, 0);
  const total = supporters.reduce((sum, s) => sum + s.amount, 0);
  totalEl.textContent = `☕ ${cups} кофе · ${fmt(total)}`;
}

async function loadRemote() {
  if (!db) { syncEl.textContent = "Офлайн · энэ төхөөрөмж"; return; }
  const { data, error } = await db
    .from(TABLE)
    .select("id, name, message, cups, amount, created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) {
    console.warn("Supabase уншихад алдаа:", error.message);
    syncEl.textContent = "Офлайн · хадгалсан жагсаалт";
    return;
  }
  supporters = data;
  saveLocal();
  render();
  syncEl.textContent = "Live · Supabase";
  syncEl.classList.add("is-live");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  const message = msgInput.value.trim();
  if (!name) {
    nameError.textContent = "Нэрээ бичнэ үү.";
    nameInput.setAttribute("aria-invalid", "true");
    nameInput.focus();
    return;
  }
  nameError.textContent = "";
  nameInput.removeAttribute("aria-invalid");

  const entry = { name, message: message || null, cups: selectedCups, amount: selectedCups * PRICE };
  donateBtn.disabled = true;
  let saved = null;
  if (db) {
    const { data, error } = await db.from(TABLE).insert(entry).select().single();
    if (error) console.warn("Supabase-д хадгалахад алдаа:", error.message);
    else saved = data;
  }
  if (!saved) {
    saved = { ...entry, id: "local-" + Date.now(), created_at: new Date().toISOString() };
    syncEl.textContent = "Офлайн · энэ төхөөрөмж";
  }
  donateBtn.disabled = false;

  supporters.unshift(saved);
  saveLocal();
  render(saved.id);
  thanks.textContent = `Баярлалаа, ${name}! ${selectedCups} кофе тань надад маш их урам өглөө ☕`;
  thanks.hidden = false;
  form.reset();
  cupButtons[0].click();
});

nameInput.addEventListener("input", () => {
  if (nameInput.value.trim()) {
    nameError.textContent = "";
    nameInput.removeAttribute("aria-invalid");
  }
});

render();
loadRemote();
