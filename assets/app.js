// SR&CA Revision — builds the top bar, progress rail, table of contents, pager and "done" tracking.
// Same engine as the Project Management revision site.
const CHAPTERS = [
  {n:1, label:"1",   file:"chapter-1.html",   short:"Concepts",       title:"Sustainability: concepts & context"},
  {n:2, label:"2",   file:"chapter-2.html",   short:"Accountability", title:"Corporate accountability"},
  {n:3, label:"3",   file:"chapter-3.html",   short:"Scrutiny",       title:"Scrutinizing accountability"},
  {n:4, label:"4",   file:"chapter-4.html",   short:"Frameworks",     title:"Frameworks, regulation & materiality"},
  {n:5, label:"4.2", file:"chapter-4-2.html", short:"Impacts",        title:"Impact accounting & materiality judgments"},
  {n:6, label:"4.3", file:"chapter-4-3.html", short:"Finance",        title:"Responses & financial effects"},
  {n:7, label:"5",   file:"chapter-5.html",   short:"Carbon",         title:"Carbon accounting"},
];
const KEY = "srca-done";
const getDone = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const setDone = (arr) => localStorage.setItem(KEY, JSON.stringify(arr));

const current = Number(document.body.dataset.chap || 0);
const page = document.body.dataset.page || "";

// ---------- top bar ----------
const bar = document.createElement("header");
bar.className = "topbar";
const done = getDone();
bar.innerHTML = `
  <div class="topbar-inner">
    <a class="brand" href="index.html">SR&amp;CA<span>/</span>Revision</a>
    <nav class="chap-pills" aria-label="Chapters">
      ${CHAPTERS.map(c => `<a href="${c.file}" class="${c.n===current?'on':''} ${done.includes(c.n)?'done':''}" title="${c.title}">Ch${c.label} · ${c.short}</a>`).join("")}
      <a href="authors.html" class="${page==='cheat'?'on':''}">★ Key authors</a>
    </nav>
  </div>
  <div class="rail" aria-hidden="true"><div class="rail-fill"></div></div>`;
document.body.prepend(bar);
const activePill = bar.querySelector(".chap-pills a.on");
if (activePill) activePill.scrollIntoView({block:"nearest", inline:"center"});

// ---------- table of contents + milestones ----------
const main = document.querySelector("main");
const toc = document.querySelector(".toc");
const sections = main ? [...main.querySelectorAll("h2[id]")] : [];
const label = h => {
  const c = h.cloneNode(true);
  c.querySelectorAll(".mock").forEach(m => m.remove());
  return c.textContent.trim() + (h.querySelector(".mock") ? " ◆" : "");
};
if (toc && sections.length) {
  toc.innerHTML = `<div class="toc-title">On this page · ◆ = asked in mock</div><ol>${sections.map(h => `<li><a href="#${h.id}">${label(h)}</a></li>`).join("")}</ol>`;
}
const rail = bar.querySelector(".rail");
const fill = bar.querySelector(".rail-fill");
const msEls = sections.map(h => {
  const b = document.createElement("button");
  b.className = "rail-ms"; b.dataset.t = label(h); b.tabIndex = -1;
  b.addEventListener("click", () => h.scrollIntoView());
  rail.appendChild(b);
  return b;
});
function layoutMilestones(){
  const max = document.documentElement.scrollHeight - innerHeight;
  sections.forEach((h,i) => {
    const y = h.getBoundingClientRect().top + scrollY - 90;
    msEls[i].style.left = Math.min(98.5, Math.max(1, (y / max) * 100)) + "%";
  });
}
function onScroll(){
  const max = document.documentElement.scrollHeight - innerHeight;
  const pct = max > 0 ? (scrollY / max) * 100 : 0;
  fill.style.width = pct + "%";
  let active = -1;
  sections.forEach((h,i) => { if (h.getBoundingClientRect().top < 140) active = i; });
  msEls.forEach((m,i) => m.classList.toggle("passed", i <= active));
  if (toc) toc.querySelectorAll("a").forEach((a,i) => a.classList.toggle("on", i === active));
}
addEventListener("scroll", onScroll, {passive:true});
addEventListener("resize", () => { layoutMilestones(); onScroll(); });
addEventListener("load", () => { layoutMilestones(); onScroll(); });
layoutMilestones(); onScroll();

// ---------- done checkbox + pager ----------
if (current && main) {
  const box = document.createElement("label");
  box.className = "done-box";
  box.innerHTML = `<input type="checkbox" ${done.includes(current)?"checked":""}> I've learned this chapter (saved on this device)`;
  box.querySelector("input").addEventListener("change", e => {
    let d = getDone().filter(x => x !== current);
    if (e.target.checked) d.push(current);
    setDone(d);
    bar.querySelector(".chap-pills a.on")?.classList.toggle("done", e.target.checked);
  });
  main.appendChild(box);
  const prev = CHAPTERS[current-2], next = CHAPTERS[current];
  const pager = document.createElement("nav");
  pager.className = "pager";
  pager.innerHTML =
    (prev ? `<a href="${prev.file}"><small>← Chapter ${prev.label}</small>${prev.title}</a>` : `<a href="index.html"><small>←</small>Home</a>`) +
    (next ? `<a class="next" href="${next.file}"><small>Chapter ${next.label} →</small>${next.title}</a>` : `<a class="next" href="authors.html"><small>Final revision →</small>Key authors</a>`);
  main.appendChild(pager);
}

// ---------- home page: colour done bars ----------
document.querySelectorAll(".cg-bar[data-n]").forEach(b => {
  if (done.includes(Number(b.dataset.n))) b.classList.add("done");
});
const countEl = document.getElementById("done-count");
if (countEl) countEl.textContent = `${done.length} / ${CHAPTERS.length} chapters learned`;
