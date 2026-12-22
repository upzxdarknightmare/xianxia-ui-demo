// Keep the quest and crafting record IDs stable across old local saves.
const catalogItems = {},
  guideTrail = [];
const rarityData = atlasData.rarities;
const demoId = new Map();
const groupItems = atlasGroups[1][1];
function appendItem(x, kind, desc) {
  const id = records.push([kind, x.name, desc, 2, []]) - 1;
  catalogItems[id] = x;
  groupItems.push(id);
  return id;
}
for (const x of Object.values(atlasData.definitions)) {
  appendItem(
    x,
    {
      equip: "อุปกรณ์",
      core: "แก่นอสูร",
      cosmetic: "แฟชั่น",
      consumable: "ของใช้",
    }[x.category],
    x.desc,
  );
}
for (const slot of combatLayout)
  for (const n of [0, 1]) {
    const o = item(slot.index, n);
    const id = appendItem(
      {
        name: o.name,
        slot: slot.slot,
        category: "equip",
        icon: o.img,
        stats: { [keys[o.i]]: o.value },
        rarity: n ? "spiritual" : "mortal",
        max_sockets: 1,
        demo: true,
      },
      "อุปกรณ์",
      "ตัวอย่างอุปกรณ์ในกระเป๋า · แสดงค่าก่อนตีบวก",
    );
    demoId.set(o.name, id);
  }
const coreIds = {};
for (const [name, icon, key, n] of [
  ["หมาป่า", "core_wolf", "ATK", 6],
  ["ศิลา", "core_golem", "DEF", 9],
  ["อสูร", "core_demon", "CRIT", 2],
]) {
  const id = appendItem(
    {
      name: "แก่น" + name,
      icon,
      stats: { [key]: n },
      rarity: "profound",
      demo: true,
      category: "core",
    },
    "แก่นอสูร",
    "ใช้ผนึกกับอุปกรณ์ในกระเป๋า",
  );
  coreIds[icon] = id;
}
catalogItems[6] = {
  name: goods[4],
  icon: "wpn_sword",
  category: "equip",
  slot: "weapon",
  stats: { ATK: 18 },
  rarity: "spiritual",
  max_sockets: 0,
  demo: true,
};
const titan =
  records.push(["จ้าวอสูร", "อสูรศิลา", "ยกแขนทุบพื้นเป็นวงกว้าง", 1, [19]]) -
  1;
atlasGroups[0][1].push(titan);
atlasMonsters[titan] = [
  "amber1",
  "ยังไม่กำหนด",
  "บอสพื้นที่",
  "เหมืองเมฆาคราม",
  "หลบวงกระแทกแล้วเข้าโจมตีเมื่อบอสพัก",
];
const atlasIds = atlasGroups.flatMap((g) => g[1]);
// Combat values are for the UI sandbox.
const hunts = {
  16: ["Normal", 420, 38, 12, 5, 20, 0, ["ยืนพัก", "ขวิด", "พุ่งชน"]],
  0: ["Normal", 510, 54, 15, 8, 11, 0, ["ยืนพัก", "กระโจนกัด", "หอนเรียกฝูง"]],
  1: ["Mini Boss", 2300, 94, 30, 25, 11, 2, ["ยืนพัก", "กรงเล็บลม"]],
  17: ["Elite", 1240, 69, 55, 20, 19, 1, ["ยืนพัก", "ทุบพื้น"]],
  18: ["Normal", 360, 46, 9, 5, 11, 3, ["ยืนพัก", "ตวัดกรงเล็บ"]],
  [titan]: ["Boss", 12500, 180, 88, 40, 19, 2, ["ยืนพัก", "แผ่นดินสะเทือน"]],
};
const tipsByMove = {
  16: [
    "หันมองเป้าหมายก่อนเลือกท่า",
    "ง้าง 0.25 วิ · ระยะขวิด 36 px",
    "ง้าง 0.8 วิ · พุ่งตรงแล้วพัก 1.2 วิ",
  ],
  0: ["จับกลุ่มตามชายป่า", "ถอยออกจากแนวปาก", "เว้นทางถอยก่อนฝูงเข้าล้อม"],
  1: ["เฝ้าเส้นทางเข้าเขตป่า", "หลบออกข้างก่อนกรงเล็บลงถึงพื้น"],
  17: ["เดินเข้าหาเป้าหมาย", "ถอยออกจากจุดตกแล้วสวน"],
  18: ["เฝ้าริมลำธาร", "หลบให้พ้นอุ้งเท้าหน้า"],
  [titan]: ["เฝ้าปากเหมือง", "ออกจากวงกระแทกทันทีที่ยกแขน"],
};
let guideTab = 0,
  guideMode = "",
  compared = null;
function journalData() {
  return (hero.guide ??= {
    pins: [],
    met: [0, 16],
    kills: {},
    drops: { 0: hero.kills > 0, 1: hero.boss > 0 },
    pending: {},
    respawn: {},
  });
}
function countHunt(id) {
  return id === 0
    ? hero.kills
    : id === 1
      ? hero.boss
      : journalData().kills[id] || 0;
}
function met(id) {
  return journalData().met.includes(id) || countHunt(id) > 0;
}
function discoveries() {
  return new Set(
    atlasIds.filter((id) =>
      hunts[id]
        ? met(id)
        : catalogItems[id] ||
          hero.seen.includes(id) ||
          hero.bag[records[id][5]] > 0,
    ),
  );
}
function shownName(id) {
  return hunts[id] && !met(id) ? "อสูรที่ยังไม่พบ" : records[id][1];
}
function resetGuide() {
  guideTrail.length = 0;
  guideMode = "";
  entry = 16;
  category = "มอนสเตอร์";
  query = "";
  guideTab = 0;
  compared = null;
  atlasPose = 0;
  atlasPaused = false;
}
function snapshot() {
  return {
    entry,
    category,
    query,
    guideMode,
    guideTab,
    atlasPose,
    atlasPaused,
  };
}
function guideBack() {
  const last = guideTrail.pop();
  if (!last) return;
  ({ entry, category, query, guideMode, guideTab, atlasPose, atlasPaused } =
    last);
  compared = null;
  render();
}
function openGuide(id, opts = {}) {
  if (!atlasIds.includes(id)) return;
  if (page === "Book" && tab === 0) {
    guideTrail.push(snapshot());
    if (guideTrail.length > 60) guideTrail.shift();
  } else guideTrail.length = 0;
  entry = id;
  category = groupForEntry(id);
  guideTab = 0;
  atlasPose = 0;
  atlasPaused = false;
  compared = opts.x || null;
  if (!opts.keep) {
    guideMode = "";
    query = "";
  }
  if (page === "Book" && tab === 0) render();
  else go("Book", 0);
}
function inspectInGuide(x) {
  const id =
    x.material != null
      ? records.findIndex((r) => r[5] === x.material)
      : x.key
        ? coreIds[x.img]
        : demoId.get(x.name);
  if (id == null || id < 0) return say("ไม่มีรายการนี้ในสารานุกรม");
  openGuide(id, { x });
}
function creditDrop(id, good) {
  const d = journalData();
  if (hunts[id]?.[6] === good) d.drops[id] = true;
}
function itemTint(id) {
  const rarity =
    catalogItems[id]?.rarity ||
    {
      2: "mortal",
      3: "mortal",
      4: "mortal",
      5: "profound",
      9: "spiritual",
      14: "earth",
      7: "spiritual",
    }[id];
  return rarityData[rarity]?.color;
}
function thumb(id) {
  return (
    '<i class="atlasThumb ' +
    (hunts[id] && !met(id) ? "undiscovered" : "") +
    '" style="border-color:#' +
    (itemTint(id) || "867749") +
    '">' +
    atlasArt(id) +
    "</i>"
  );
}
function jump(id, suffix = "", opts = {}) {
  return act(thumb(id) + "<span>" + shownName(id) + suffix + "</span>", () =>
    openGuide(id, opts),
  );
}
function guideTabs(labels) {
  return (
    '<div class="guideTabs">' +
    labels
      .map((n, j) =>
        act(
          n,
          () => {
            guideTab = j;
            render();
          },
          j === guideTab,
        ),
      )
      .join("") +
    "</div>"
  );
}
function guideActions(body) {
  return "<footer>" + body + "</footer>";
}
function remainingBoss(id) {
  return Math.max(
    0,
    Math.ceil(((journalData().respawn[id] || 0) - Date.now()) / 1000),
  );
}
function encounter(id) {
  const d = journalData();
  if (!met(id)) {
    d.met.push(id);
    finish("พบ " + records[id][1]);
    return;
  }
  if (remainingBoss(id)) return say("รอบอสเกิดอีกครั้ง");
  if (id === 1 && hero.kills < 2) return say("ล่าหมาป่าวายุให้ครบ 2 ตัวก่อน");
  if (id === 0) hero.kills++;
  else if (id === 1) hero.boss++;
  else d.kills[id] = countHunt(id) + 1;
  if (id === 1 || id === titan)
    d.respawn[id] = Date.now() + (id === 1 ? 30000 : 60000);
  d.pending[id] = (d.pending[id] || 0) + 1;
  reveal(id);
  guideTab = 2;
  finish("บันทึกการสังหารแล้ว · เก็บของที่ดรอปได้เลย");
}
function grabDrop(id) {
  const d = journalData(),
    n = d.pending[id],
    g = hunts[id][6];
  if (!n) return;
  syncBag();
  if (!hero.bag[g] && !state().bag.includes(null)) return say("กระเป๋าเต็ม");
  obtain(g, n);
  creditDrop(id, g);
  d.pending[id] = 0;
  finish("ได้รับ " + goods[g] + " × " + n);
}
function mobDetails(id) {
  const d = journalData(),
    h = hunts[id],
    m = atlasMonsters[id],
    kills = countHunt(id),
    known = met(id);
  const move = h[7],
    loot = records.findIndex((r) => r[5] === h[6]);
  let s = guideTabs(["ทั่วไป", "สกิล", "ของดรอป"]);
  if (guideTab === 0) {
    s += info("พื้นที่", m[3]);
    if (known)
      s +=
        info("ประเภท", h[0]) +
        info("ขอบเขต", m[1]) +
        info("สังหาร", kills + " ครั้ง");
    if (kills)
      s +=
        '<div class="beastStats">' +
        ["HP", "ATK", "DEF", "ต้านสถานะ"]
          .map((k, j) => info(k, h[j + 1] + (j === 3 ? "%" : "")))
          .join("") +
        "</div><h3>" +
        m[2] +
        "</h3><p>" +
        m[4] +
        "</p>";
    else
      s += empty(
        known
          ? "สังหารครั้งแรกเพื่อดูค่าสถานะและวิธีรับมือ"
          : "พบอสูรเพื่อบันทึกภาพและชื่อ",
      );
  } else if (guideTab === 1) {
    s += known
      ? "<h3>เลือกดูท่า</h3>" +
        move
          .map((n, j) =>
            act(
              n,
              () => {
                atlasPose = j;
                atlasPaused = false;
                render();
              },
              atlasPose === j,
            ),
          )
          .join("") +
        (kills
          ? "<p>" + tipsByMove[id][atlasPose] + "</p>"
          : empty("สังหารครั้งแรกเพื่อดูวิธีรับมือ"))
      : empty("พบมอนสเตอร์ก่อนเพื่อดูท่า");
  } else {
    s +=
      "<h3>ของที่เคยได้รับ</h3>" +
      (d.drops[id]
        ? jump(loot)
        : empty("ยังไม่มีบันทึก · เก็บของจากมอนสเตอร์ตัวนี้เพื่อเปิดเผย")) +
      (d.pending[id]
        ? act("เก็บของ × " + d.pending[id], () => grabDrop(id), true)
        : "");
  }
  if (remainingBoss(id)) s += '<p data-timer="' + id + '"></p>';
  if (id === 1 && known && hero.kills < 2)
    s += info("ล่าหมาป่าก่อน", hero.kills + " / 2");
  s += guideActions(
    act(known ? "จำลองล่า" : "จำลองพบ", () => encounter(id), true),
  );
  return s;
}
function compareItem(x) {
  const i = combatLayout.find((o) => o.slot === x.slot)?.index;
  if (i == null) return empty("ไม่มีช่องสวมใส่ที่ตรงกัน");
  const worn = state().wear[i],
    equipped = i === 0 && hero.gear;
  const values = (o) => {
    const v = {};
    if (o) {
      v[keys[o.i]] = plus(o);
      if (o.core) v[o.core.key] = (v[o.core.key] || 0) + o.core.value;
    }
    return v;
  };
  const a = equipped ? { ATK: 18 } : values(worn);
  const b =
    compared?.i != null
      ? values(compared)
      : Object.fromEntries(
          Object.entries(x.stats).map(([k, v]) => [k.toUpperCase(), v]),
        );
  return (
    "<small>สวมอยู่ · " +
    (equipped ? goods[4] : worn ? worn.name + " +" + worn.n : "ว่าง") +
    "</small>" +
    [...new Set([...Object.keys(a), ...Object.keys(b)])]
      .map((k) => info(k, (a[k] || 0) + " → " + (b[k] || 0)))
      .join("") +
    "<small>" +
    (compared?.i != null
      ? "รวมตีบวกและแก่นของชิ้นที่เลือก"
      : "เทียบกับค่าพื้นฐานของชิ้นนี้") +
    "</small>"
  );
}
function itemDetails(id) {
  const x = catalogItems[id],
    r = records[id],
    tier =
      rarityData[
        x?.rarity ||
          {
            2: "mortal",
            3: "mortal",
            4: "mortal",
            5: "profound",
            7: "spiritual",
            9: "spiritual",
            14: "earth",
          }[id]
      ];
  const count = x?.category === "equip" ? Math.min(2, tier.option_count) : 0;
  let body = '<h2 style="color:#' + tier.color + '">' + tier.name + "</h2>";
  if (x) {
    body += Object.entries(x.stats || {})
      .map(([k, n]) => info(k.toUpperCase(), n))
      .join("");
    if (x.category === "equip") {
      body +=
        info("ช่องผนึกแก่น", x.max_sockets) +
        "<h3>ออปชันสุ่ม</h3>" +
        (count
          ? "<p>" +
            count +
            " แถว · ค่าละ 1–" +
            tier.option_max +
            "</p><small>" +
            atlasData.option_pool.join(" / ").toUpperCase() +
            "</small>"
          : "<small>ไม่มีออปชันสุ่ม</small>") +
        act("เทียบกับที่สวม", () =>
          dialog("เปรียบเทียบอุปกรณ์", compareItem(x)),
        );
    }
    if (x.core_effect) body += "<p>" + x.core_effect + "</p>";
  }
  if (r[5] != null) body += info("ในกระเป๋า", hero.bag[r[5]]);
  if ([6, 9].includes(id)) {
    const f = Number(id === 9);
    body +=
      "<h3>สูตรผลิต · มี / ใช้</h3>" +
      recipes[f]
        .map((n, k) =>
          n ? jump([2, 3, 5, 4][k], "　" + hero.bag[k] + " / " + n) : "",
        )
        .join("") +
      guideActions(
        act(
          "ไปโรงหลอม",
          () => {
            formula = f;
            go("Book", 5);
          },
          true,
        ),
      );
  } else if ([2, 3, 4, 5].includes(id)) {
    const source =
      id === 2
        ? jump(0)
        : id === 5
          ? jump(1)
          : info("พื้นที่", locations[id === 3 ? 1 : 0]);
    body +=
      "<h3>แหล่งที่มา</h3>" +
      source +
      "<h3>ใช้ผลิต</h3>" +
      jump(id === 4 ? 9 : 6);
  } else if (id === 14) body += linkTo("ภารกิจกระบี่เล่มแรก", "Book", 1);
  else if (id === 7) body += linkTo("สำนัก", "Sect");
  else
    body +=
      '<p class="sourceNote">' +
      (x?.demo
        ? "ข้อมูลตัวอย่างในต้นแบบ"
        : "อ้างอิงข้อมูลไอเทมในเกม · ยังไม่กำหนดแหล่งผลิตในเดโม") +
      "</p>";
  return body;
}
function skillDetail(id) {
  const k = id === 8 ? 1 : 0,
    a = arts[k];
  return (
    "<h2>" +
    a.passive +
    "</h2><p>" +
    a.effect(power(Math.floor(hero.books[k] / 100))) +
    "</p>" +
    info("แหล่งที่มา", a.origin) +
    info("แนวทาง", a.nature) +
    info("สถานะ", k === hero.active ? "ใช้งานอยู่" : "เรียนแล้ว") +
    guideActions(
      act(
        "เปิดเคล็ดวิชา",
        () => {
          main.dataset.manual = k;
          go("N", 0);
        },
        true,
      ),
    )
  );
}
function playMore() {
  const sprite = main.querySelector(".atlasStage .specimen");
  if (!sprite || !met(entry)) return;
  if (entry === 16 || (entry === 17 && !atlasPose)) return playAtlas();
  if (entry === 17) {
    sprite.style.backgroundImage = "url(assets/slam.png)";
    sprite.style.backgroundSize = "500% 400%";
  } else if (entry === 0 || entry === 1 || (entry === titan && atlasPose)) {
    if (atlasPose) sprite.classList.add(atlasPose === 2 ? "howl" : "lunge");
    sprite.style.animationPlayState = atlasPaused ? "paused" : "running";
    return;
  } else if (entry === 18 && !atlasPose) return;
  let i = atlasPaused ? Number(main.dataset.poseFrame || 0) : 0;
  const id = entry;
  function frame() {
    if (!sprite.isConnected) return;
    main.dataset.poseFrame = i;
    if (id === 17)
      sprite.style.backgroundPosition =
        (i % 5) * 25 + "% " + (Math.floor(i / 5) * 100) / 3 + "%";
    else
      sprite.style.backgroundImage =
        "url(assets/" + (id === 18 ? "fox" : "amber") + ((i % 8) + 1) + ".png)";
    if (!atlasPaused) {
      i = (i + 1) % (id === 17 ? 20 : 8);
      setTimeout(frame, id === 17 ? 90 : 145);
    }
  }
  frame();
}
function updateTimers() {
  for (const el of main.querySelectorAll("[data-timer]")) {
    const n = remainingBoss(+el.dataset.timer);
    el.textContent = n ? "เกิดอีกครั้งใน " + n + " วินาที" : "พร้อมพบในพื้นที่";
  }
}
setInterval(updateTimers, 1000);

function atlasView() {
  const d = journalData(),
    known = discoveries();
  let group = atlasGroups.find(([g]) => g === category) || atlasGroups[0];
  const pool = query ? atlasIds : guideMode === "pins" ? d.pins : group[1];
  const matches = pool.filter(
    (k) =>
      atlasIds.includes(k) &&
      [
        shownName(k),
        records[k][0],
        groupForEntry(k),
        hunts[k] ? atlasMonsters[k][3] : locations[records[k][3]],
        catalogItems[k]?.rarity ? rarityData[catalogItems[k].rarity].name : "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (matches.length && !matches.includes(entry)) {
    entry = matches[0];
    guideTab = atlasPose = 0;
    atlasPaused = false;
    compared = null;
  }
  const id = entry,
    r = records[id],
    isMob = !!hunts[id],
    seen = !isMob || met(id);
  const buttons = atlasGroups
    .map(([n, ids]) =>
      act(n, () => openGuide(ids[0]), !guideMode && !query && n === category),
    )
    .join("");
  const modeBtn = (label, key) =>
    act(
      label,
      () => {
        guideTrail.push(snapshot());
        guideMode = key;
        query = "";
        entry = d.pins.find((k) => atlasIds.includes(k)) ?? entry;
        guideTab = atlasPose = 0;
        compared = null;
        render();
      },
      guideMode === key && !query,
    );
  const header =
    "<header>" +
    act("← ย้อนกลับ", guideBack, false, !guideTrail.length) +
    buttons +
    modeBtn("★ ปักหมุด", "pins") +
    "<small>พบ " +
    known.size +
    " / " +
    atlasIds.length +
    "</small></header>";
  const list = matches
    .map((k) =>
      act(
        thumb(k) +
          "<span>" +
          shownName(k) +
          "<small>" +
          (hunts[k] ? atlasMonsters[k][3] : records[k][0]) +
          (d.pins.includes(k) ? "　★" : "") +
          "</small></span>",
        () => openGuide(k, { keep: true }),
        k === id,
      ),
    )
    .join("");
  const left =
    "<section>" +
    searchBox("atlasSearch", query, "ค้นหาทุกหมวด") +
    '<div class="atlasNav">' +
    list +
    "</div><small>" +
    (query ? "ผลการค้นหา" : guideMode ? "รายการส่วนตัว" : category) +
    "　" +
    matches.length +
    " รายการ</small></section>";
  let mid = "",
    right = "";
  if (!matches.length)
    mid =
      '<article class="atlasEmpty">' +
      (query ? "ไม่พบรายการ" : "กด ☆ ที่รายการเพื่อปักหมุด") +
      "<p>" +
      act("กลับไปดูมอนสเตอร์", () => openGuide(16)) +
      "</p></article>";
  else {
    const pin = act(
      d.pins.includes(id) ? "★ ปักแล้ว" : "☆ ปักหมุด",
      () => {
        if (d.pins.includes(id)) removeId(d.pins, id);
        else d.pins.unshift(id);
        saveJourney();
        render();
      },
      d.pins.includes(id),
    );
    let body;
    {
      const pose =
        isMob && seen
          ? hunts[id][7]
              .map((label, j) =>
                act(
                  label,
                  () => {
                    atlasPose = j;
                    atlasPaused = false;
                    guideTab = 1;
                    render();
                  },
                  atlasPose === j,
                ),
              )
              .join("") +
            act(atlasPaused ? "เล่น" : "หยุด", () => {
              const animation = main
                .querySelector(".atlasStage .specimen")
                ?.getAnimations()[0];
              const time = animation?.currentTime;
              atlasPaused = !atlasPaused;
              render();
              const next = main
                .querySelector(".atlasStage .specimen")
                ?.getAnimations()[0];
              if (next && time != null) next.currentTime = time;
            })
          : "";
      const desc = isMob
        ? seen
          ? countHunt(id)
            ? tipsByMove[id][atlasPose]
            : "พบแล้ว · สังหารเพื่อบันทึกวิธีรับมือ"
          : "ยังไม่พบ · " + atlasMonsters[id][3]
        : r[2];
      mid =
        "<article><small>" +
        (isMob && seen ? hunts[id][0] + "　·　" : "") +
        r[0] +
        "</small><h2>" +
        shownName(id) +
        '</h2><div style="--frame:' +
        (itemTint(id) ? "#" + itemTint(id) : "transparent") +
        '" class="atlasStage ' +
        (seen ? "" : "undiscovered") +
        '" role="img" aria-label="' +
        shownName(id) +
        '">' +
        atlasArt(id) +
        '</div><div class="poseRow">' +
        pose +
        "</div><p>" +
        desc +
        "</p>" +
        (isMob ? "<small>จำลองการล่า · ค่าต่อสู้และรางวัลทดลอง</small>" : "") +
        "</article>";
      body = isMob
        ? mobDetails(id)
        : [8, 15].includes(id)
          ? skillDetail(id)
          : itemDetails(id);
    }
    right =
      '<aside><div class="guideTop"><small>' +
      groupForEntry(id) +
      "</small>" +
      pin +
      "</div>" +
      body +
      "</aside>";
  }
  main.className = "atlas guide";
  main.innerHTML = header + left + mid + right;
  listen("atlasSearch", (v) => {
    query = v;
    atlasPose = guideTab = 0;
    atlasPaused = false;
  });
  main.querySelector(".atlasNav .on")?.scrollIntoView({ block: "nearest" });
  updateTimers();
  playMore();
}
if (location.hash === "#atlas") go("Book", 0);
