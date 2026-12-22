const quick = document.createElement("div");
quick.style.cssText =
  "position:absolute;bottom:29px;left:598px;display:flex;gap:2px;background:#041919;padding:3px;border:1px solid #846637;z-index:5";
world.append(quick);
const cooldown = new Map();
window.addEventListener("message", ({ source, data: d }) => {
  if (source !== parent || d?.type !== "training") return;
  document.querySelector(".orb").dataset.tip =
    "หลินเยว่ · MAIN " + d.exp + "% · JOB " + d.xp + "%";
  const pct = (d.v % 100) + "%",
    lv = Math.floor(d.v / 100);
  painting.querySelector("span").textContent = d.name + "　↗";
  painting.setAttribute("aria-label", "เปิด" + d.name);
  painting.style.backgroundPosition = d.dragon
    ? "-1239px -305px"
    : "-826px -305px";
  book.dataset.tip = "ฝึกวิชา · " + d.name;
  book.style.setProperty("--learn", pct);
  document.getElementById("learn").style.width = pct;
  info.querySelector(".flex").textContent = "ความคืบหน้า　" + pct;
  info.querySelector("p").textContent = d.dragon
    ? "เสริม HP · ATK · QI"
    : "เสริม ASPD · HIT · QI";
  pick(Math.min(9, d.main), d.main === 9 && d.exp === 100);
  document.querySelector("#me > .meter .flex").innerHTML =
    "<b>HP</b>" + d.hp + " / " + d.hp;
  document.querySelector("#me .meter.qi .flex").innerHTML =
    "<b>QI</b>120 / " + d.qi;
  document.querySelector("#me .meter.qi i").style.width = 12000 / d.qi + "%";
  const jobName = "กระบี่วายุ Lv." + d.job;
  document
    .querySelectorAll(".pct")
    .forEach((e) => (e.textContent = d.exp + "%"));
  document
    .querySelectorAll(".main i")
    .forEach((e) => (e.style.width = d.exp + "%"));
  document
    .querySelectorAll(".job i")
    .forEach((e) => (e.style.width = d.xp + "%"));
  document
    .querySelectorAll("[data-tip].job")
    .forEach((e) => (e.dataset.tip = jobName + " · " + d.xp + "%"));
  document.querySelector(".xp.job .flex").textContent =
    jobName + "　" + d.xp + "%";
  document.querySelector(".foot.job label").textContent = "JOB　" + jobName;
  document.querySelector(".foot.job em").textContent = d.xp + "%";
  document.querySelector("#dot").textContent = jobName;
  document.querySelector(".dots .job").textContent = "JOB " + d.xp + "%";
  quick.replaceChildren();
  d.slots.forEach(([name, url, rank, seconds = 3], i) => {
    const b = document.createElement("button");
    b.title = name + (rank ? " Lv." + rank : " • ลงแต้มที่ K → ผังวิชา");
    b.disabled = !rank;
    b.style.cssText =
      "width:40px;height:59px;padding:37px 0 0;text-shadow:1px 1px black;color:white;border:1px solid #b99853;background:#032723;opacity:" +
      (rank ? 1 : 0.55);
    b.style.backgroundImage = "url(" + url + ")";
    b.style.backgroundSize = "38px 38px";
    b.style.backgroundRepeat = "no-repeat";
    function tick() {
      let n = Math.ceil(((cooldown.get(name) || 0) - Date.now()) / 1000);
      b.textContent = n > 0 ? n + " วิ" : String(i + 1);
      b.disabled = !rank || n > 0;
      if (n > 0 && b.isConnected) setTimeout(tick, 250);
    }
    b.onclick = () => {
      cooldown.set(name, Date.now() + seconds * 1000);
      tick();
    };
    quick.append(b);
    tick();
  });
});
window.addEventListener(
  "keydown",
  (e) => {
    if (/^[1-7]$/.test(e.key) && !e.altKey && quick.children.length) {
      e.stopImmediatePropagation();
      quick.children[+e.key - 1].click();
    }
  },
  true,
);
function hudLink(label, key, x, y, w, h) {
  const b = document.createElement("button");
  b.setAttribute("aria-label", label);
  b.dataset.tip = label;
  b.style.cssText =
    "position:absolute;z-index:6;border:0;background:transparent;padding:0;cursor:pointer;left:" +
    x +
    "px;top:" +
    y +
    "px;width:" +
    w +
    "px;height:" +
    h +
    "px";
  b.onmouseenter = () => (b.style.boxShadow = "inset 0 0 12px #ffde83");
  b.onmouseleave = () => (b.style.boxShadow = "");
  b.onclick = () => parent.postMessage("key-" + key, "*");
  world.append(b);
}
["ตัวละคร", "บำเพ็ญ", "วิชายุทธ์", "กระเป๋า", "ตันเถียน"].forEach((n, i) =>
  hudLink(n, "unkim"[i], 1335 + i * 62, 844, 61, 74),
);
hudLink("แผนที่", "j", 1515, 13, 132, 165);
hudLink("เพื่อนและแชต", "f", 21, 765, 344, 154);
document.querySelector(".orb").onclick = () => parent.postMessage("key-u", "*");
document.querySelector(".orb").style.cursor = "pointer";
window.addEventListener(
  "keydown",
  (e) => {
    if (["8", "9", "x", "p"].includes(e.key.toLowerCase()))
      e.stopImmediatePropagation();
  },
  true,
);
window.addEventListener("message", ({ source, data: d }) => {
  if (source !== parent || d?.type !== "training" || !d.ui) return;
  const u = d.ui;
  team.replaceChildren();
  team.hidden = !u.showParty;
  document.getElementById("effects").style.opacity = u.fx / 100;
  u.party.forEach((name, i) => {
    const a = document.createElement("div");
    a.className = "ally";
    a.innerHTML =
      '<img src="' +
      icons[4 + (i % 2)] +
      '"><div><small>Lv. ' +
      [9, 11, 14, 12][i] +
      '</small><span></span><i style="--hp:' +
      [84, 61, 90, 70][i] +
      '%"></i></div>';
    a.querySelector("span").textContent = name;
    a.style.cursor = "pointer";
    a.onclick = () => parent.postMessage("party-menu", "*");
    team.append(a);
  });
});
