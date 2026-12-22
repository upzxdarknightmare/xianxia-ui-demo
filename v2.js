const equipment = [
  "wpn_sword",
  "eq_head",
  "eq_armor",
  "eq_bracer",
  "eq_pants",
  "eq_boots",
  "eq_cloak",
  "eq_ring",
  "eq_jade",
  "eq_gourd",
  "eq_fabao",
  "eq_jade",
];
const titles = [
  "กระบี่",
  "มงกุฎ",
  "เกราะ",
  "ปลอกแขน",
  "สนับขา",
  "รองเท้า",
  "ผ้าคลุม",
  "แหวนมิติ",
  "หยก",
  "น้ำเต้า",
  "กระบี่วิญญาณ",
  "ต่างหู",
];
const keys = [
  "ATK",
  "HP",
  "DEF",
  "HIT",
  "DEF",
  "ASPD",
  "HP",
  "CRIT",
  "QI",
  "HP",
  "ATK",
  "HIT",
];
const item = (i, n = 0) => ({
  i,
  name: titles[i] + (n ? "จันทร์ขาว" : "ไผ่เขียว"),
  img: equipment[i],
  n,
  q: 1,
  value: [12, 34, 16, 5, 8, 2, 32, 2, 24, 45, 7, 3][i],
});
const crystal = (name, img, key, value, q) => ({
  name: "แก่น" + name,
  img,
  key,
  value,
  q,
});
function state() {
  return (hero.ui ??= {
    wear: equipment.map((_, i) => item(i)),
    bag: [
      item(0, 4),
      crystal("หมาป่า", "core_wolf", "ATK", 6, 4),
      item(2, 2),
      item(7, 1),
      crystal("ศิลา", "core_golem", "DEF", 9, 2),
      item(5, 3),
      crystal("อสูร", "core_demon", "CRIT", 2, 1),
      item(1, 1),
      item(8, 3),
      item(11, 1),
      item(4, 2),
      item(10, 3),
      ...Array(28).fill(null),
    ],
    friends: [0, 1, 2],
    requests: [3, 4],
    blocked: [],
    party: [1],
    chat: {},
    guild: true,
    donated: 0,
    vault: 5,
    rep: 80,
    flags: {},
    history: [],
    stock: [12, 10, 3, 8, 1, 5],
    guildRank: 1,
  });
}
const ui = () => state().flags;
const pic = (id) => '<img draggable="false" src="assets/' + id + '.png">';
const plus = (x) => x.value + x.n * (x.i === 0 ? 3 : 2);
function gearBonus(s) {
  s.DEF = 0;
  for (const x of state().wear)
    if (x) {
      s[keys[x.i]] += plus(x);
      if (x.core) s[x.core.key] += x.core.value;
    }
}
function swapCraft() {
  if (hero.gear) {
    const x = state().wear[0];
    if (x && !storeItem(x)) {
      hero.gear = false;
      hero.bag[4]++;
      return say("กระเป๋าเต็ม");
    }
    state().wear[0] = null;
  }
}
function storeItem(x) {
  const b = state().bag,
    i = b.indexOf(null);
  if (i < 0) return false;
  b[i] = x;
  return true;
}
const ask = (title, body, doIt, label = "ยืนยัน") =>
  dialog(title, body, [[label, doIt]]);
const act = action;
const linkTo = (label, p, t = 0) => act(label, () => go(p, t));
const panel = (title, s) =>
  "<section><h2>" + title + "</h2>" + s + "</section>";
const info = (a, b) =>
  '<div class="vline"><span>' + a + "</span><b>" + b + "</b></div>";
const face = (i) =>
  '<i class="face">' +
  cut("Friends", 321, 309 + i * 72, 63, 62, 0, 0, 57, 57) +
  "</i>";
const cash = () => '<b class="cash">◆ ' + hero.gold + " ตำลึง</b>";
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function screen(cols, ...contents) {
  main.className = "v2";
  main.style.setProperty("--grid", cols);
  main.innerHTML = contents.join("");
}
const empty = (s) => '<p class="empty">' + s + "</p>";
let filter = 0,
  search = "",
  friend = 0,
  marketQuery = "",
  sortPrice = false,
  drag = null;
function searchBox(id, value, hint) {
  return (
    '<input type="search" id="' +
    id +
    '" placeholder="' +
    hint +
    '" value="' +
    esc(value) +
    '">'
  );
}
function listen(id, update) {
  $(id).oninput = (e) => {
    const el = e.target,
      pos = el.selectionStart;
    update(el.value);
    render();
    $(id).focus();
    $(id).setSelectionRange(pos, pos);
  };
}
function detail(x, compare = true) {
  if (x.material != null)
    return (
      "<strong>" +
      x.name +
      " × " +
      x.q +
      "</strong><p>" +
      records.find((r) => r[5] === x.material)[2] +
      "</p>"
    );
  const other = state().wear[x.i];
  return (
    "<strong>" +
    x.name +
    (x.n ? " +" + x.n : "") +
    "</strong><p>" +
    (x.key
      ? x.key + " +" + x.value + " · ใช้ผนึกกับอุปกรณ์"
      : keys[x.i] +
        " +" +
        plus(x) +
        (compare && other && other !== x
          ? "　(สวมอยู่ +" + plus(other) + ")"
          : "") +
        "<br>" +
        (x.core
          ? x.core.name + " · " + x.core.key + " +" + x.core.value
          : "ช่องผนึกว่าง  0 / 1")) +
    "</p>" +
    (x.lock ? "🔒 ล็อกอยู่" : "")
  );
}
function moveItem(from, to) {
  if (!from || from === to) return;
  const s = state(),
    at = (k) => (k[0] === "w" ? s.wear : s.bag);
  const a = at(from),
    b = at(to),
    i = +from.slice(1),
    j = +to.slice(1),
    x = a[i],
    y = b[j];
  if (!x) return;
  if (x.material === 4 && to === "w0") return inspectMaterial(4);
  if (x.key && y && y.i != null) return seal(x, y);
  if ((b === s.wear && x.i !== j) || (a === s.wear && y && y.i !== i))
    return say("ชนิดอุปกรณ์ไม่ตรงช่อง");
  if (x.lock || y?.lock) return say("ปลดล็อกก่อนย้าย");
  if (b === s.wear && j === 0 && hero.gear) {
    hero.gear = false;
    hero.bag[4]++;
  }
  a[i] = y;
  b[j] = x;
  finish("ย้ายแล้ว");
}
function seal(x, y) {
  if (x.lock || y.lock || y.core) return say("ช่องผนึกไม่ว่างหรือไอเทมถูกล็อก");
  ask(
    "ผนึกแก่นอสูร",
    detail(y, false) + "ใช้ " + x.name + " 1 ชิ้น · " + x.key + " +" + x.value,
    () => {
      y.core = { ...x, q: 1 };
      if (!--x.q) state().bag[state().bag.indexOf(x)] = null;
      finish("ผนึกสำเร็จ");
    },
    "ผนึก",
  );
}
function inspectItem(k) {
  document.querySelector(".hoverBox")?.remove();
  const s = state(),
    w = k[0] === "w",
    i = +k.slice(1),
    x = (w ? s.wear : s.bag)[i];
  if (!x) {
    if (w && i === 0 && hero.gear) inspectMaterial(4);
    return;
  }
  const choices = [
    [
      x.lock ? "ปลดล็อก" : "ล็อก",
      () => {
        x.lock = !x.lock;
        finish();
      },
    ],
  ];
  if (!x.lock) {
    if (x.key) {
      choices.push([
        "เลือกอุปกรณ์",
        () =>
          dialog(
            "เลือกชิ้นที่ต้องการผนึก",
            detail(x),
            [...s.wear, ...s.bag]
              .filter((y) => y?.i != null && !y.core && !y.lock)
              .map((y) => [y.name + " +" + y.n, () => seal(x, y)]),
          ),
      ]);
      if (x.q > 1)
        choices.push([
          "แบ่งกอง",
          () =>
            ask(
              "แบ่งกอง",
              'จำนวน <input type="number" id="splitN" value="1" min="1" max="' +
                (x.q - 1) +
                '">',
              () => {
                const q = $("splitN").valueAsNumber;
                if (!Number.isInteger(q) || q < 1 || q >= x.q)
                  return say("จำนวนไม่ถูกต้อง");
                if (!storeItem({ ...x, q })) return say("กระเป๋าเต็ม");
                x.q -= q;
                finish("แบ่งกองแล้ว");
              },
            ),
        ]);
    } else {
      choices.unshift([
        w ? "ถอด" : "สวมใส่",
        () => {
          if (w && !s.bag.includes(null)) return say("กระเป๋าเต็ม");
          moveItem(k, w ? "b" + s.bag.indexOf(null) : "w" + x.i);
        },
      ]);
      if (x.core)
        choices.push([
          "ถอดแก่น",
          () => {
            if (!storeItem(x.core)) return say("กระเป๋าเต็ม");
            x.core = null;
            finish("ถอดแก่นแล้ว");
          },
        ]);
      else
        choices.push([
          "ใส่แก่น",
          () => {
            const cores = s.bag.filter((y) => y?.key && !y.lock);
            dialog(
              "เลือกแก่นผนึก",
              cores.length ? x.name : "ไม่มีแก่นที่ใช้ได้",
              cores.map((y) => [
                y.name + " " + y.key + " +" + y.value,
                () => seal(y, x),
              ]),
            );
          },
        ]);
      const chance = Math.max(5, 90 - 12 * x.n),
        cost = (x.n + 1) * 20;
      choices.push([
        "ตีบวก",
        () =>
          ask(
            "ทดลองตีบวก +" + (x.n + 1),
            "โอกาสสำเร็จ " +
              chance +
              "% · ใช้ " +
              cost +
              ' ตำลึง<br>หากล้มเหลวอุปกรณ์และแก่นจะหายไป<br><label><input type="checkbox" id="protect"> ใช้เหล็กดำ 3 ก้อนกันแตก (จำลอง)</label>',
            () => {
              const protect = $("protect").checked;
              if (hero.gold < cost || (protect && hero.bag[1] < 3))
                return say("เงินหรือเหล็กดำไม่พอ");
              hero.gold -= cost;
              if (protect) hero.bag[1] -= 3;
              if (Math.random() * 100 < chance) {
                x.n++;
                finish("สำเร็จ · " + x.name + " +" + x.n);
              } else {
                if (!protect) (w ? s.wear : s.bag)[i] = null;
                finish(
                  protect
                    ? "ล้มเหลว · ป้องกันการแตกแล้ว"
                    : "ตีบวกล้มเหลว · อุปกรณ์แตก",
                );
              }
            },
            "ตีบวก",
          ),
      ]);
    }
  }
  dialog(
    x.name,
    '<div class="inspectV">' + pic(x.img) + detail(x) + "</div>",
    choices,
  );
}
function tile(x, k) {
  return (
    '<button class="tile ' +
    (x?.core ? "socketed" : "") +
    '" data-slot="' +
    k +
    '" aria-label="' +
    (x?.name || "ช่องว่าง") +
    '" draggable="' +
    !!x +
    '">' +
    (x
      ? pic(x.img) +
        "<small>" +
        (x.lock ? "◆ " : "") +
        (x.n ? "+" + x.n : x.q > 1 ? x.q : "") +
        "</small>"
      : k === "w0" && hero.gear
        ? pic("wpn_sword")
        : "") +
    "</button>"
  );
}
let statDetail = false;
function charSwitch(labels, current, select) {
  return (
    '<div class="wearSwitch">' +
    labels
      .map((n, i) =>
        act(
          n,
          () => {
            select(!!i);
            render();
          },
          current === !!i,
        ),
      )
      .join("") +
    "</div>"
  );
}
function characterStats() {
  const t = stats();
  const overview =
    "<h2>สถานะตัวละคร</h2>" +
    info("ระดับวิชาสำนัก", swordLevel()) +
    info("พลังชีวิต", t.HP) +
    info("ปราณ", t.QI) +
    '<div class="baseGroup">' +
    ["STR", "VIT", "AGI", "INT", "DEX", "LUK"]
      .map(
        (k, i) =>
          "<div>" +
          pic(k.toLowerCase()) +
          "<span>" +
          ["กำลัง", "กายา", "ว่องไว", "ปราณ", "จิต", "วาสนา"][i] +
          " <small>" +
          k +
          "</small></span><b>" +
          5 +
          "</b></div>",
      )
      .join("") +
    "</div>";
  const groups = [
    [
      "โจมตี",
      [
        ["โจมตีกายภาพ", t.ATK],
        ["โจมตีปราณ", 0],
        ["ความแม่นยำ (HIT)", t.HIT],
        ["โอกาสคริติคอล", t.CRIT + "%"],
        ["ความเสียหายคริติคอล", "150%"],
        ["ความเร็วโจมตี (ASPD)", t.ASPD],
        ["โจมตีต่อวินาที", (50 / Math.max(1, 200 - t.ASPD)).toFixed(2)],
        ["ทุบเกราะบอส", "0%"],
      ],
    ],
    [
      "ป้องกัน",
      [
        ["ป้องกันกายภาพ", t.DEF],
        ["ป้องกันปราณ", 0],
        ["หลบหลีก (FLEE)", 100],
        ["หลบหลีกสมบูรณ์", "1%"],
        ["ต้านทานคริติคอล", "0%"],
        ["ลดความเสียหาย", "0%"],
        ["ต้านทานสถานะ", "0%"],
      ],
    ],
    [
      "พลังและการฟื้นฟู",
      [
        ["พลังชีวิตสูงสุด", t.HP],
        ["ปราณสูงสุด", t.QI],
        ["ฟื้นพลังชีวิต", "2 / วิ"],
        ["ฟื้นปราณ", "3 / วิ"],
        ["ประสิทธิภาพโอสถชีวิต", "100%"],
        ["ประสิทธิภาพโอสถปราณ", "100%"],
      ],
    ],
    [
      "ความเร็วและการใช้วิชา",
      [
        ["ความเร็วเคลื่อนที่", 118],
        ["ลดเวลาร่าย", "0%"],
        ["ลดเวลาชาร์จ", "0%"],
        ["ลดคูลดาวน์", "0%"],
        ["ลดการใช้ปราณ", "0%"],
        ["ลดคูลดาวน์พุ่งตัว", "0%"],
        ["ความเร็วโจมตีหลังพุ่ง", "0%"],
      ],
    ],
    [
      "สถานะหลัก",
      [
        ["กำลัง (STR)", 5],
        ["กายา (VIT)", 5],
        ["ว่องไว (AGI)", 5],
        ["ปราณ (INT)", 5],
        ["จิต (DEX)", 5],
        ["วาสนา (LUK)", 5],
      ],
    ],
    [
      "อื่น ๆ",
      [
        ["โบนัสการผลิต", "0%"],
        ["น้ำหนักสูงสุด", 2000],
      ],
    ],
  ];
  const details =
    '<div class="allStats" tabindex="0">' +
    groups
      .map(
        ([title, rows]) =>
          "<h3>" +
          title +
          "</h3>" +
          rows.map(([label, n]) => info(label, n)).join(""),
      )
      .join("") +
    "</div>";
  return (
    '<section class="statsPanel">' +
    charSwitch(["ภาพรวม", "รายละเอียด"], statDetail, (v) => (statDetail = v)) +
    (statDetail ? details : overview) +
    "</section>"
  );
}
// Slot IDs and labels are copied from the game's data/items.json.
const lookSlots = [
  { slot: "cos_hair", label: "ทรงผม" },
  { slot: "cos_outfit", label: "ชุดแฟชั่น" },
  { slot: "cos_cloak", label: "ผ้าคลุม" },
  { slot: "cos_acc1", label: "เครื่องประดับ 1" },
  { slot: "cos_acc2", label: "เครื่องประดับ 2" },
];
const combatLayout = [
  { slot: "weapon", label: "อาวุธหลัก", index: 0 },
  { slot: "head", label: "หมวก/ปิ่น", index: 1 },
  { slot: "armor", label: "เสื้อคลุม", index: 2 },
  { slot: "pants", label: "กางเกง", index: 4 },
  { slot: "boots", label: "รองเท้า", index: 5 },
  { slot: "cloak", label: "ผ้าคลุม", index: 6 },
  { slot: "bracer", label: "ปลอกแขน", index: 3 },
  { slot: "earring", label: "ต่างหู", index: 11 },
  { slot: "pendant", label: "หยกพกเอว", index: 8 },
  { slot: "spatial_ring", label: "แหวนมิติ", index: 7 },
  { slot: "artifact", label: "ของวิเศษ", index: 9 },
  { slot: "fabao", label: "ศาสตราเซียน", index: 10 },
];
const lookExamples = {
  cos_hair: ["cos_hair", "ปิ่นหยกเจ้าสำนัก"],
  cos_outfit: ["cos_outfit", "ชุดกระบี่เมฆาคราม"],
  cos_cloak: ["eq_cloak", "ผ้าคลุมไผ่เขียว"],
  cos_acc1: ["eq_jade", "หยกประดับเมฆา"],
  cos_acc2: ["eq_ring", "แหวนประดับเมฆา"],
};
function characterWear(s) {
  if (!s.looks) {
    const old = s.cosmetic || [];
    s.looks = {
      cos_hair: !!old[1],
      cos_outfit: !!s.outfit,
      cos_cloak: !!old[6],
      cos_acc1: !!old[8],
      cos_acc2: !!old[7],
    };
    delete s.cosmetic;
    delete s.outfit;
  }
  const portrait = s.looks.cos_outfit
    ? cut("Fashion", 291, 290, 272, 343, 0, 0, 286, 361)
    : cut("D", 690, 319, 260, 400, 0, 0, 278, 428);
  const equipped = lookSlots.filter(({ slot }) => s.looks[slot]).length;
  function choose({ slot, label }) {
    const [icon, name] = lookExamples[slot],
      on = s.looks[slot];
    dialog(
      "แฟชั่น · " + label,
      '<div class="inspectV">' +
        pic(icon) +
        "<strong>" +
        name +
        "</strong><p>" +
        (on ? "สวมอยู่" : "พร้อมสวม") +
        "</p></div>" +
        (slot === "cos_outfit"
          ? "เปลี่ยนรูปลักษณ์เท่านั้น"
          : "ตัวอย่างช่องสวมใส่ · ยังไม่มีภาพแยกชิ้น"),
      [
        [
          on ? "ถอด" : "สวมใส่",
          () => {
            s.looks[slot] = !on;
            finish();
          },
        ],
      ],
    );
  }
  const looks = () =>
    '<div class="lookRail">' +
    lookSlots
      .map((def) => {
        const { slot, label } = def,
          [icon, name] = lookExamples[slot],
          on = s.looks[slot];
        const id = handlers.push(() => choose(def)) - 1;
        return (
          '<button data-act="' +
          id +
          '" class="lookSlot ' +
          (on ? "dressed" : "vacant") +
          '" data-look="' +
          slot +
          '" aria-label="แฟชั่น ' +
          label +
          '" title="' +
          label +
          " · " +
          (on ? name : "ว่าง") +
          '">' +
          pic(icon) +
          "<small>" +
          label +
          "</small></button>"
        );
      })
      .join("") +
    "</div>";
  const gear = () =>
    [0, 6]
      .map(
        (start) =>
          '<div class="wearRail">' +
          combatLayout
            .slice(start, start + 6)
            .map(({ index, label }) =>
              tile(s.wear[index], "w" + index).replace(
                "<button ",
                '<button title="' + label + '" ',
              ),
            )
            .join("") +
          "</div>",
      )
      .join("");
  const count = fashion
    ? "แฟชั่น　" + equipped + " / " + lookSlots.length
    : "สวมใส่　" +
      (s.wear.filter(Boolean).length + Number(hero.gear)) +
      " / 12　 ·　 ผนึกแก่น　" +
      s.wear.filter((x) => x?.core).length;
  return (
    '<section class="wearPanel">' +
    charSwitch(["อุปกรณ์", "แฟชั่น"], fashion, (v) => (fashion = v)) +
    '<div class="heroArt ' +
    (fashion ? "lookView" : "") +
    '"><figure>' +
    portrait +
    "</figure>" +
    (fashion ? looks() : gear()) +
    '</div><div class="gearCount">' +
    count +
    '</div><small class="wearHelp">' +
    (fashion
      ? "แฟชั่นเปลี่ยนรูปลักษณ์เท่านั้น"
      : "ลากเพื่อสวมใส่　·　คลิกขวาเพื่อจัดการ") +
    "</small></section>"
  );
}
const inventoryGroups = ["ทั้งหมด", "อุปกรณ์", "แก่น", "วัตถุดิบ", "ของใช้"];
function groupOfGood(i) {
  return i === 4 ? 1 : i === 5 ? 4 : 3;
}
function groupOfSlot(x) {
  return x.material != null ? groupOfGood(x.material) : x.key ? 2 : 1;
}
function syncBag() {
  const b = state().bag;
  for (let i = 0; i < b.length; i++) {
    const id = b[i]?.material;
    if (id != null) {
      if (!hero.bag[id]) b[i] = null;
      else b[i].q = hero.bag[id];
    }
  }
  hero.bag.forEach((q, material) => {
    if (!q || b.some((x) => x?.material === material)) return;
    const x = { material, q, name: goods[material] };
    if (!storeItem(x)) b.push(x);
  });
  while (b.length > 40 && b.includes(null)) b.splice(b.lastIndexOf(null), 1);
}
function characterBag(s) {
  syncBag();
  const count = s.bag.filter(Boolean).length,
    icons = materialArt();
  const match = s.bag
    .map((x, i) => ({ x, i }))
    .filter(
      ({ x }) =>
        (!filter && !search) ||
        (x &&
          (!filter || filter === groupOfSlot(x)) &&
          x.name.includes(search)),
    );
  const cells = match
    .map(({ x, i }) =>
      x?.material == null
        ? tile(x, "b" + i)
        : '<button class="tile goodsTile" data-slot="b' +
          i +
          '" aria-label="' +
          x.name +
          '" draggable="true">' +
          icons[x.material] +
          "<small>" +
          x.q +
          "</small></button>",
    )
    .join("");
  const filters = inventoryGroups
    .map((n, i) =>
      act(
        n,
        () => {
          filter = i;
          search = "";
          render();
        },
        filter === i,
      ),
    )
    .join("");
  const sort = act("จัดเรียง", () => {
    s.bag.sort((a, b) => (a ? groupOfSlot(a) : 10) - (b ? groupOfSlot(b) : 10));
    finish("จัดเรียงกระเป๋าแล้ว");
  });
  return panel(
    "กระเป๋า　<small>" + count + " / 40</small>" + cash(),
    '<div class="filters">' +
      filters +
      '</div><div class="bagTools">' +
      searchBox("findBag", search, "ค้นหาไอเทม") +
      sort +
      '</div><div class="bagGrid">' +
      cells +
      '<i class="blankCell"></i>'.repeat(Math.max(0, 40 - match.length)) +
      (match.length ? "" : empty("ไม่พบไอเทม")) +
      '</div><div class="bagFoot">' +
      meter(
        count > 40
          ? "กระเป๋าเกินความจุ"
          : "ใช้พื้นที่　" + count + " / 40 ช่อง",
        Math.min(100, Math.round((count * 100) / 40)),
      ) +
      "<small>ลากเพื่อย้าย　·　คลิกขวาเพื่อจัดการ</small></div>",
  );
}
function playerView() {
  for (const x of [...state().wear, ...state().bag])
    if (x?.i === 11 && x.img === "talisman") {
      x.img = "eq_jade";
      x.name = x.name.replace("ยันต์", "ต่างหู");
    }
  const s = state();
  const scroll = statDetail ? main.dataset.statScroll || 0 : 0;
  tabs.innerHTML =
    '<div class="charHeading"><span>หลินเยว่　<b>Lv.' +
    (9 + hero.main) +
    "</b></span><span>สำนักกระบี่</span><span>หลอมกายา　<b>ขั้นกลาง " +
    hero.main +
    "</b></span></div>";
  screen(
    "374px 403px 1fr",
    characterStats(),
    characterWear(s),
    characterBag(s),
  );
  main.classList.add("characterPage");
  const list = main.querySelector(".allStats");
  if (list) {
    list.scrollTop = scroll;
    list.onscroll = () => (main.dataset.statScroll = list.scrollTop);
  }
  main.querySelectorAll("[data-look]").forEach(
    (b) =>
      (b.oncontextmenu = (e) => {
        e.preventDefault();
        b.click();
      }),
  );
  listen("findBag", (v) => (search = v));
  for (const b of main.querySelectorAll("[data-slot]")) {
    const k = b.dataset.slot,
      x = (k[0] === "w" ? s.wear : s.bag)[+k.slice(1)];
    b.onclick = b.oncontextmenu = (e) => {
      e.preventDefault();
      if(e.shiftKey && (x||(k==="w0"&&hero.gear)))return inspectInGuide(x||{material:4}); if (x?.material != null) inspectMaterial(x.material);
      else inspectItem(k);
    };
    b.ondragstart = (e) => {
      drag = k;
      e.dataTransfer.setData("text/plain", k);
      b.onmouseleave();
    };
    b.ondragend = () => (drag = null);
    b.ondragover = (e) => e.preventDefault();
    b.ondrop = (e) => {
      e.preventDefault();
      moveItem(drag, k);
      drag = null;
    };
    b.onmouseleave = () => document.querySelector(".hoverBox")?.remove();
    b.onmouseenter = () => {
      if (!x || drag || modal.children.length) return;
      const rect = b.getBoundingClientRect(),
        base = app.getBoundingClientRect(),
        scale = base.width / 1672;
      const left = (rect.left - base.left) / scale,
        top = (rect.top - base.top) / scale;
      app.insertAdjacentHTML(
        "beforeend",
        '<div class="hoverBox" style="left:' +
          (left > 1250 ? left - 315 : left + 70) +
          "px;top:" +
          Math.min(725, top) +
          'px">' +
          detail(x) +
          "คลิกขวาเพื่อจัดการ</div>",
      );
    };
  }
}
const people = ["ชิงหลัว", "ไป๋อวิ๋น", "เฉินเฟิง", "เยว่หลิง", "หลิวเหยียน"];
const artBox = (key, x, y, w, h, W, H) =>
  '<div class="artBox" style="width:' +
  W +
  "px;height:" +
  H +
  'px">' +
  cut(key, x, y, w, h, 0, 0, W, H) +
  "</div>";
const removeId = (l, i) => {
  if (l.includes(i)) l.splice(l.indexOf(i), 1);
};
function social() {
  const s = state(),
    list = [s.friends, s.party, s.requests, s.blocked][tab];
  if (!list.includes(friend)) friend = list[0];
  const i = friend,
    name = people[i],
    offline = i === 2;
  const member = (j) =>
    face(j) +
    "<span>" +
    people[j] +
    "<small>" +
    (j === 2 ? "ออฟไลน์" : "ออนไลน์ · " + locations[j % 3]) +
    "</small></span>";
  const left = panel(
    pages.Friends[tab + 1] + "　" + list.length,
    (tab === 1
      ? info("หลินเยว่", "หัวหน้ากลุ่ม　" + (1 + list.length) + "/5")
      : "") +
      '<div class="vlist">' +
      list
        .map((j) =>
          act(
            member(j),
            () => {
              friend = j;
              render();
            },
            j === i,
          ),
        )
        .join("") +
      "</div>" +
      (list.length ? "" : empty("ยังไม่มีรายการ")) +
      (tab !== 0
        ? linkTo("ดูเพื่อน", "Friends")
        : linkTo("คำขอ " + s.requests.length, "Friends", 2)),
  );
  let body = "";
  if (name) {
    const history = (s.chat[i] ??= []);
    if (tab === 0)
      body =
        act(
          s.party.includes(i) ? "อยู่ในปาร์ตี้" : "เชิญเข้าปาร์ตี้",
          () => {
            s.party.push(i);
            finish(name + " เข้าร่วมปาร์ตี้จำลอง");
          },
          true,
          offline || s.party.includes(i) || s.party.length >= 4,
        ) +
        act("บล็อก", () =>
          ask("บล็อก " + name, "นำออกจากเพื่อนและปาร์ตี้", () => {
            removeId(s.friends, i);
            removeId(s.party, i);
            s.blocked.push(i);
            finish();
          }),
        ) +
        '<div class="chatV"><small>บทสนทนาจำลอง · เก็บในเครื่อง</small><p>' +
        name +
        "　ไปล่าราชาหมาป่าด้วยกันไหม?</p>" +
        history.map((t) => '<p class="mine">' + esc(t) + "</p>").join("") +
        '</div><input id="chatInput" maxlength="140" placeholder="พิมพ์ข้อความ แล้วกด Enter"> ' +
        act(
          "ส่ง",
          () => {
            const t = $("chatInput").value.trim();
            if (t) {
              history.push(t);
              finish();
              $("chatInput").focus();
            }
          },
          true,
          offline,
        );
    if (tab === 1)
      body =
        info("พื้นที่", locations[i % 3]) +
        linkTo("หากิจกรรม", "Events") +
        act("นำออก", () =>
          ask("นำออกจากปาร์ตี้", name, () => {
            removeId(s.party, i);
            finish();
          }),
        );
    if (tab === 2)
      body =
        "<p>ขอเพิ่มคุณเป็นเพื่อน</p>" +
        act(
          "ยอมรับ",
          () => {
            s.friends.push(i);
            removeId(list, i);
            finish("เพิ่มเพื่อนแล้ว");
          },
          true,
        ) +
        act("ปฏิเสธ", () => {
          removeId(list, i);
          finish();
        });
    if (tab === 3)
      body = act("ปลดบล็อก", () => {
        removeId(list, i);
        s.requests.push(i);
        finish("ย้ายกลับไปที่คำขอ");
      });
  }
  screen(
    "385px 1fr",
    left,
    panel(name || "สหาย", body || empty("เลือกเพื่อนหรือรอคำขอใหม่")),
  );
  if ($("chatInput")) {
    $("chatInput").onkeydown = (e) => {
      if (e.key === "Enter" && !e.isComposing)
        e.target.nextElementSibling.click();
    };
    let box = main.querySelector(".chatV");
    box.scrollTop = box.scrollHeight;
  }
}
function rewards() {
  return [
    ["เยี่ยมยุทธภพ", true, 30],
    ["ล่าหมาป่า 2 ตัว", hero.kills >= 2, 60],
    ["ปราบราชาหมาป่า 3 ครั้ง", hero.boss >= 3, 180],
    ["ร่วมชุมนุมกิลด์", ui().joined, 50],
  ];
}
function badges() {
  const pending = rewards().some(([, ok], i) => ok && !ui()["claim" + i]);
  for (const [i, on] of [
    [5, state().requests.length],
    [6, pending],
    [2, available() > 0],
  ])
    nav.children[i]?.classList.toggle("notify", !!on);
}
function guildView() {
  const s = state(),
    f = ui();
  const banner = artBox("Guild", 1160, 240, 330, 215, 365, 238);
  if (!s.guild)
    return screen(
      "1fr",
      panel(
        "เมฆาเร้น",
        banner +
          act(
            "เข้าร่วมกิลด์",
            () => {
              s.guild = true;
              finish();
            },
            true,
          ),
      ),
    );
  let body = [
    "<h3>ประกาศจากประมุข</h3><p>คืนนี้พบกันที่หุบเขาอสูรศิลา ก่อนบอสเกิดเวลา 18:00 น.</p>" +
      info("สมาชิก", linkTo("ดูรายชื่อ", "Guild", 1)) +
      info("ชุมนุมประจำสัปดาห์", linkTo("ลงชื่อ", "Guild", 2)) +
      info("สนับสนุนกิลด์", linkTo("บริจาค", "Guild", 4)),
    people
      .map((n, i) =>
        info(
          '<span class="member">' + face(i) + n + "</span>",
          act(
            s.friends.includes(i)
              ? "สนทนา"
              : s.blocked.includes(i)
                ? "บล็อกอยู่"
                : "ดูคำขอ",
            () => {
              friend = i;
              go("Friends", s.friends.includes(i) ? 0 : 2);
            },
            false,
            s.blocked.includes(i),
          ),
        ),
      )
      .join(""),
    info(
      "ชุมนุมปราบอสูรศิลา",
      act(
        f.joined ? "ลงชื่อแล้ว" : "เข้าร่วม",
        () => {
          f.joined = true;
          finish("รับรางวัลที่หน้ากิจกรรม");
        },
        true,
        !!f.joined,
      ),
    ) +
      linkTo("ตารางบอส", "Events", 2) +
      linkTo("รับรางวัล", "Events", 3),
    info("เหล็กดำในคลัง", s.vault) +
      info("เหล็กดำในกระเป๋า", hero.bag[1]) +
      act(
        "ฝาก 1",
        () => {
          hero.bag[1]--;
          s.vault++;
          finish();
        },
        false,
        !hero.bag[1],
      ) +
      act(
        "ถอน 1",
        () => {
          s.vault--;
          obtain(1);
          finish();
        },
        false,
        !s.vault,
      ),
    info("เงินคงเหลือ", cash()) +
      [10, 50, 100]
        .map((g) =>
          act(
            "บริจาค " + g,
            () =>
              ask("บริจาคให้เมฆาเร้น", g + " ตำลึง", () => {
                hero.gold -= g;
                s.donated += g;
                finish("บริจาคแล้ว");
              }),
            false,
            g > hero.gold,
          ),
        )
        .join(""),
  ][tab];
  screen(
    "1fr 420px",
    panel(pages.Guild[tab + 1], body),
    panel(
      "เมฆาเร้น",
      banner +
        info("ยอดบริจาค", s.donated) +
        meter("เป้าหมาย 500 ตำลึง", Math.min(100, Math.floor(s.donated / 5))) +
        "<p>" +
        act("ออกจากกิลด์", () =>
          ask("ออกจากกิลด์", "ออกจากเมฆาเร้น?", () => {
            s.guild = false;
            finish();
          }),
        ) +
        "</p>",
    ),
  );
}
function vMarket() {
  const s = state(),
    ids = goods.map((_, i) => i).filter((i) => goods[i].includes(marketQuery));
  if (sortPrice) ids.sort((a, b) => prices[a] - prices[b]);
  function log(t) {
    s.history.unshift(t);
    finish(t);
  }
  const i = trade,
    p = prices[i],
    v = Math.floor(p * 0.8);
  screen(
    "1fr 485px",
    panel(
      "ตลาดกลาง　" + cash(),
      searchBox("marketSearch", marketQuery, "ค้นหาสินค้า") +
        act(
          "ราคาต่ำก่อน",
          () => {
            sortPrice = !sortPrice;
            render();
          },
          sortPrice,
        ) +
        (ids
          .map((j) =>
            info(
              act(
                goods[j],
                () => {
                  trade = j;
                  render();
                },
                j === i,
              ),
              "× " + s.stock[j] + "　　 ◆ " + prices[j],
            ),
          )
          .join("") || empty("ไม่พบสินค้า")) +
        "<h3>ประวัติล่าสุด</h3>" +
        s.history
          .slice(0, 5)
          .map((t) => info(t, ""))
          .join(""),
    ),
    panel(
      goods[i],
      info("ครอบครอง", hero.bag[i]) +
        act(
          "ซื้อ 1 · " + p,
          () =>
            ask("ซื้อ " + goods[i], p + " ตำลึง", () => {
              s.stock[i]--;
              hero.gold -= p;
              obtain(i);
              log("ซื้อ " + goods[i] + " −" + p);
            }),
          true,
          hero.gold < p || !s.stock[i],
        ) +
        act(
          "ตั้งขาย · " + v,
          () => {
            hero.bag[i]--;
            hero.orders.push(i);
            log("ลงขาย " + goods[i]);
          },
          false,
          !hero.bag[i] || hero.orders.length >= 3,
        ) +
        "<h3>รายการของฉัน　" +
        hero.orders.length +
        " / 3</h3>" +
        (hero.orders
          .map((g, j) =>
            info(
              goods[g],
              act("จำลองขาย", () => {
                hero.orders.splice(j, 1);
                const m = Math.floor(prices[g] * 0.8);
                hero.gold += m;
                log("ขาย " + goods[g] + " +" + m);
              }) +
                act("ถอน", () => {
                  hero.orders.splice(j, 1);
                  obtain(g);
                  log("ถอน " + goods[g]);
                }),
            ),
          )
          .join("") || empty("ยังไม่มีรายการขาย")) +
        linkTo("เปิดกระเป๋า", "D"),
    ),
  );
  listen("marketSearch", (v) => (marketQuery = v));
}
function renderV2() {
  if (page !== "D") fashion = false;
  handlers.length = 0;
  const fn = {
    Settings: preferences,
    D: playerView,
    Friends: social,
    Sect: schoolBoard,
    Guild: guildView,
    Events: activityBoard,
    K: techniqueView,
  }[page];
  if (fn) {
    fn();
    return true;
  }
  if (page === "Map") {
    draw();
    if (largeMenus) fitArtwork();
    locations.slice(0, 2).forEach((n, i) => btn(n, () => travel(i), "", tabs));
    return true;
  }
  return false;
}
render();
syncHud();
function hudState() {
  return {
    party: state().party.map((i) => people[i]),
    fx: state().fx ?? 100,
    showParty: state().showParty !== false,
    showTips: state().showTips !== false,
  };
}
function preferences() {
  const s = state();
  const toggle = (key, title) =>
    info(
      title,
      act(
        s[key] === false ? "ปิดอยู่" : "เปิดอยู่",
        () => {
          s[key] = s[key] === false;
          finish();
        },
        s[key] !== false,
      ),
    );
  const shortcuts = [
    ["ตัวละครและกระเป๋า", "I / U"],
    ["บำเพ็ญและตันเถียน", "N / M"],
    ["ผังวิชา", "K"],
    ["ภารกิจและสารานุกรม", "Q / B"],
    ["กิลด์และเพื่อน", "G / F"],
    ["แผนที่", "J"],
    ["ช่องลัดสนาม", "1 – 7"],
    ["ย้อนกลับ", "Esc"],
  ];
  const left = [
    toggle("showParty", "รายชื่อปาร์ตี้บน HUD") +
      toggle("showTips", "คำแนะนำด้านล่าง") +
      info(
        "ความทึบไอคอนสถานะ",
        '<span id="fxValue">' + (s.fx ?? 100) + "%</span>",
      ) +
      '<input id="fxRange" type="range" value="' +
      (s.fx ?? 100) +
      '" style="width:95%"><p>' +
      act("สลับเต็มจอ", async () => {
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch {
          say("เบราว์เซอร์ไม่อนุญาตโหมดเต็มจอ");
        }
      }) +
      "</p>",
    shortcuts.map((r) => info(...r)).join(""),
    info("ภาษาที่รองรับ", "ไทย") + "<p>ยินดีต้อนรับสู่ลานฝึกยุทธ์</p>",
  ][tab];
  screen(
    "1fr 450px",
    panel(pages.Settings[tab + 1], left),
    panel(
      "ต้นแบบ V2",
      "<p>ข้อมูลทดลองเก็บในเบราว์เซอร์เครื่องนี้</p><p>ใช้ปุ่มเริ่มใหม่ในหน้าสารานุกรมเพื่อล้างข้อมูล</p>" +
        linkTo("สารานุกรม", "Book") +
        act("กลับสนาม", field),
    ),
  );
  if ($("fxRange"))
    $("fxRange").oninput = (e) => {
      s.fx = +e.target.value;
      $("fxValue").textContent = s.fx + "%";
      saveJourney();
    };
}

