const townNames = ["พ่อค้าเฉิน", "ผู้ดูแลคลังหลิว", "ช่างหลิน"];
const fieldLinks = document.createElement("div");
fieldLinks.id = "fieldLinks";
fieldLinks.hidden = page !== "Field";
app.append(fieldLinks);
const inkIcon = (path) =>
  '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  path +
  '"/></svg>';
const shortcutsTown = [
  [
    "ภารกิจ",
    "Q",
    "M7 6h18v20H7z M4 4h24v3H4z M4 25h24v3H4z M12 12h8 M12 16h8 M12 20h4",
    () => go("Book", 1),
  ],
  [
    "สารานุกรม",
    "B",
    "M16 9Q9 4 3 6v19q6-2 13 2 7-4 13-2V6q-6-2-13 3v18 M7 11l5 1m-5 4 5 1m8-5 5-1m-5 6 5-1",
    () => go("Book", 0),
  ],
  [
    "เข้าเมือง",
    "แผนที่เมือง",
    "M3 13l6-2 7-7 7 7 6 2-4 2H7z M7 15v11m18-11v11M4 27h24M12 27V17h8v10M5 20h6m10 0h6",
    () => go("Map", 1),
  ],
];
const dockTown = document.createElement("div");
dockTown.className = "dockTown";
fieldLinks.append(dockTown);
for (const [title, key, path, fn] of shortcutsTown) {
  const b = btn(inkIcon(path) + "<span>" + title + "</span>", fn, "", dockTown);
  b.title = title + " · " + key;
}
const merchantArt =
  '<svg viewBox="0 0 40 52" shape-rendering="crispEdges" aria-hidden="true">' +
  '<ellipse cx="20" cy="49" rx="18" ry="3" fill="#47280b55"/>' +
  '<path fill="#29191c" d="M4 19h9v-5h3v-4h17v10h-2v4h-3v3h4v3h2v10h-3v6h-2v2h3v2h-9v-3h-6v3H8v-3h3v-6H4z"/>' +
  '<path fill="#88502b" d="M5 20h8v19H5z"/><path fill="#f1b348" d="M5 21h8v2H5zm0 13h8v2H5z"/>' +
  '<path fill="#174941" d="M15 26h13v4h3v10h-3v6H12v-6H9v-9h3v-3h3z"/><path fill="#248477" d="M14 28h6v6h-4v5h-5v-8h3zm4 11h6v5h-6zm8-10h3v4h-3z"/>' +
  '<path fill="#ffcf76" d="M17 26h3v2h2v2h2v3h-2v-2h-2v-2h-3zm-2 10h13v2H15zm-3 7h16v1H12z"/>' +
  '<path fill="#bd4927" d="M22 36h6v3h-3v5h-2v-5h-1z"/>' +
  '<path fill="#e79557" d="M18 15h13v7h-3v3h-8v-3h-4v-4h2zm-4 18h4v4h-4zm15-1h3v4h-3z"/>' +
  '<path fill="#ffce8a" d="M21 16h10v5H21zm-7 17h3v2h-3zm15-1h3v2h-3z"/>' +
  '<path fill="#352129" d="M22 17h2v2h-2zm7 0h2v2h-2zm-6 4h6v1h-6zm1 2h4v3h-4zM6 12h4v-2h4V8h3V5h3V3h5v3h3v2h3v2h3v2h3v3H6z"/>' +
  '<path fill="#c27b24" d="M8 13h4v-2h4V9h3V6h3V4h2v3h3v2h2v2h3v2h3v1H8z"/><path fill="#ffe084" d="M9 13h25v1H9zm6-2h5V9h2V6h2v5h-4v1h-5z"/>' +
  '<path fill="#8f2e21" d="M16 10h14v2H16zm-2 4h2v11h-2z"/></svg>';
btn(
  "<span>◆ พ่อค้าเฉิน</span>" + merchantArt,
  () => talkTown(0),
  "merchantSprite",
  fieldLinks,
).title = "คลิกเพื่อสนทนา";
function cityTargets() {
  const targets = [
    ["คลังส่วนตัว", 785, 92, () => talkTown(1)],
    ["ร้านค้า", 239, 266, () => talkTown(0)],
    ["อาจารย์", 197, 88, () => go("N", 0)],
    ["กระดานภารกิจ", 517, 158, () => go("Book", 1)],
    ["ลานประลอง", 802, 300, field],
  ];
  targets.forEach(([name, x, y, fn], i) => {
    spot(x - 44, y - 27, 88, 104, name, fn);
    spot(983, 82 + i * 52, 215, 49, name, fn);
  });
}
function cityFooter(host) {
  [0, 1, 2].forEach((i) =>
    btn(
      ["ร้านค้า", "คลัง", "โรงหลอม"][i] + " · " + townNames[i],
      () => talkTown(i),
      "",
      host,
    ),
  );
}
function openMaterials() {
  filter = groupOfGood(4 + formula);
  search = "";
  go("D", 0);
}
function inspectMaterial(i) {
  const r = records.findIndex((x) => x[5] === i);
  const opts = [["แหล่งที่มา", () => readEntry(r)]];
  if (i === 4 && (hero.gear || hero.bag[i]))
    opts.unshift([
      hero.gear ? "ถอดกระบี่" : "สวมกระบี่",
      () => {
        if (!hero.gear && state().wear[0]?.lock) return say("ปลดล็อกอาวุธก่อน");
        hero.bag[4] += hero.gear ? 1 : -1;
        hero.gear = !hero.gear;
        swapCraft();
        finish();
      },
    ]);
  dialog(
    goods[i],
    records[r][2] + "<p>ในกระเป๋า × " + hero.bag[i] + "</p>",
    opts,
  );
}
function townClose() {
  dismiss();
  if (page === "Field") $("hud").focus();
}
function townWindow(i, mode) {
  document.querySelector(".hoverBox")?.remove();
  modal.innerHTML =
    '<section class="townPane ' +
    mode +
    '"><header>' +
    (i === 0
      ? '<i class="hatPortrait">' + merchantArt + "</i>"
      : face([1, 0, 2][i])) +
    "<div><small>" +
    ["ร้านร้อยสมบัติ", "คลังนครเมฆาคราม", "โรงหลอมเมฆาคราม"][i] +
    "</small><h2>" +
    townNames[i] +
    '</h2></div><div class="townButtons"></div></header><div id="townBody"></div></section>';
  const x = btn("×", townClose, "", modal.querySelector(".townButtons"));
  x.setAttribute("aria-label", "จบสนทนา");
  x.focus({ preventScroll: true });
  return $("townBody");
}
function talkTown(i) {
  const host = townWindow(i, "speaking");
  host.innerHTML =
    "<p>" +
    [
      "ข้ามีทั้งโอสถและวัตถุดิบ เจ้าอยากซื้อเสบียงหรือขายของที่ล่ามาได้ล่ะ?",
      "ฝากของไว้กับข้าได้ เมื่อกลับมาเมืองก็แวะมารับคืนได้เสมอ",
      "อยากได้กระบี่คู่ใจหรือ? เอาวัตถุดิบมาให้พร้อม แล้วข้าจะสอนเจ้าหลอมกระบี่เล่มแรก",
    ][i] +
    "</p>";
  const choices = [
    [
      ["เปิดร้านค้า", () => stall()],
      ["ตลาดกลาง", () => go("Book", 7)],
      ["คลังอยู่ที่ไหน?", () => go("Map", 1)],
    ],
    [["เปิดคลังส่วนตัว", () => tradeTown(true)]],
    [
      ["เปิดโรงหลอม", () => go("Book", 5)],
      ["ภารกิจกระบี่เล่มแรก", () => go("Book", 1)],
    ],
  ][i];
  choices.forEach(([title, fn], j) => btn(title, fn, j ? "" : "on", host));
  btn("ไว้คราวหน้า", townClose, "", host);
}
function tradeTown(bank, reverse = false, i = 0, n = 1, feedback = "") {
  const host = townWindow(bank ? 1 : 0, "trading");
  const labels = bank ? ["ฝาก", "ถอน"] : ["ซื้อ", "ขาย"],
    op = labels[+reverse];
  const p = reverse ? Math.floor(prices[i] * 0.6) : prices[i];
  const limit = bank
    ? (reverse ? hero.bank : hero.bag)[i]
    : reverse
      ? hero.bag[i]
      : Math.floor(hero.gold / p);
  n = Math.max(1, Math.min(n, limit));
  const draw = (qty) => tradeTown(bank, reverse, i, qty);
  host.innerHTML =
    '<div class="townBar"><b>◆ ' +
    hero.gold +
    ' ตำลึง</b></div><div class="tradeCols"><div class="tradeList"></div><div class="tradeDetail"></div></div><footer aria-live="polite">' +
    (feedback || "เลือกสิ่งของและจำนวนที่ต้องการ") +
    "</footer>";
  const bar = host.querySelector(".townBar"),
    list = host.querySelector(".tradeList"),
    details = host.querySelector(".tradeDetail");
  labels.forEach((label, j) =>
    btn(label, () => tradeTown(bank, !!j, i), j === +reverse ? "on" : "", bar),
  );

  const goodsArt = materialArt();
  goods.forEach((g, j) =>
    btn(
      goodsArt[j] +
        "<span>" +
        g +
        "</span><small>" +
        (bank
          ? "กระเป๋า " + hero.bag[j] + "　คลัง " + hero.bank[j]
          : (reverse ? "× " + hero.bag[j] + "　" : "") +
            "◆ " +
            (reverse ? Math.floor(prices[j] * 0.6) : prices[j])) +
        "</small>",
      () => tradeTown(bank, reverse, j),
      j === i ? "on" : "",
      list,
    ),
  );
  details.innerHTML =
    "<h2>" +
    goods[i] +
    "</h2><p>" +
    records.find((r) => r[5] === i)[2] +
    "</p>" +
    info("ในกระเป๋า", hero.bag[i]) +
    (bank ? info("ในคลัง", hero.bank[i]) : info("ราคาต่อชิ้น", p + " ตำลึง")) +
    '<div class="qty"></div>' +
    info(
      bank ? "จำนวนที่จะ" + op : reverse ? "ได้รับ" : "จ่าย",
      bank ? n + " ชิ้น" : p * n + " ตำลึง",
    );
  const q = details.querySelector(".qty");
  btn("−", () => draw(n - 1), "", q).disabled = n <= 1;
  q.insertAdjacentHTML("beforeend", "<strong>" + n + "</strong>");
  btn("+", () => draw(n + 1), "", q).disabled = n >= limit;
  btn("สูงสุด", () => draw(limit), "", q).disabled = !limit;
  btn(
    limit
      ? op + " " + n + " ชิ้น"
      : bank || reverse
        ? "ไม่มีไอเทม"
        : "เงินไม่พอ",
    () => {
      if (bank) {
        hero.bank[i] += reverse ? -n : n;
        hero.bag[i] += reverse ? n : -n;
      } else if (reverse) {
        hero.bag[i] -= n;
        hero.gold += n * p;
      } else {
        obtain(i, n);
        hero.gold -= n * p;
      }
      saveJourney();
      render();
      tradeTown(bank, reverse, i, 1, op + goods[i] + " × " + n + " สำเร็จ");
    },
    "on",
    details,
  ).disabled = !limit;
  btn("ย้อนกลับ", () => talkTown(bank ? 1 : 0), "", details);
}

function materialArt() {
  const token = (paths) =>
    '<svg class="matIcon" viewBox="0 0 32 32" shape-rendering="crispEdges">' +
    paths +
    "</svg>";
  const goodsArt = [
    token(
      '<path fill="#93694b" d="M14 4h12v9l-4 8-8 6H4l7-7 3-7z"/><path fill="#e8cb93" d="M15 8h10l-5 12-8 5H5l7-6z"/><path fill="#fff8dd" d="M16 8h5l-5 11-9 5 7-7z"/><path fill="#a77d48" d="M14 4l12 2v5L13 9z"/>',
    ),
    token(
      '<path fill="#475266" d="M3 18l8-9 15-3 4 9-9 10-16 1z"/><path fill="#8797a8" d="M3 18l8-9 15-3-8 10z"/><path fill="#283343" d="M18 16l8-10 4 9-9 10z"/><path fill="#c5dcea" d="M5 17l7-7 13-3-9 5z"/>',
    ),
    pic("core_wolf"),
    token(
      '<path fill="#559a54" d="M6 29l9-14 2-8 8-5-1 8-6 5-4 7 7-6 9-1-5 7-13 2-4 6z"/><path fill="#b9e16e" d="M11 22L4 14 3 6l8 5 2 6zm5-7 2-9 7-4zm-3 8 10-6 7-2-10 6z"/><path fill="#99f3ee" d="M15 4h2v4h-3V6h1zm9 20h3v4h-4v-2h1z"/>',
    ),
    pic("wpn_sword"),
    pic("pot_qi"),
  ];
  return goodsArt;
}
function journalNav() {
  const settings = nav.lastElementChild;
  settings.classList.add("journalEntry");
  settings.innerHTML =
    inkIcon(
      "M13 3h6l1 4 4 2 4-1 2 5-3 3v2l3 3-3 5-4-1-3 2-1 3h-6l-1-3-4-2-4 1-2-5 3-3v-3l-3-3 3-5 4 1 3-2z M21 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0",
    ) + "ตั้งค่า<span></span>";
  const icons = [
    '<path d="M5 3h22v5H5zm3 6h16v16H8zm-3 17h22v4H5z"/><path stroke="#855220" stroke-width="1.6" d="M11 13h10m-10 4h10m-10 4h6"/>',
    '<path d="M15 8Q10 4 3 5v19q7-1 12 3zm2 0q5-4 12-3v19q-7-1-12 3z"/><path stroke="#855220" stroke-width="1.4" d="m6 10 6 2m-6 3 6 2m8-5 6-2m-6 7 6-2"/>',
  ];
  for (let i = 0; i < 2; i++) {
    const [name, key, , fn] = shortcutsTown[i];
    const selected =
      page === "Book" && (i === 0 ? tab === 1 : [0, 6].includes(tab));
    const b = btn(
      '<svg viewBox="0 0 32 32"><defs><linearGradient id="leaf' +
        i +
        '" x2="0" y2="1"><stop stop-color="#fff1aa"/><stop offset="1" stop-color="#cf812b"/></linearGradient></defs><g fill="url(#leaf' +
        i +
        ')">' +
        icons[i] +
        "</g></svg>" +
        name +
        "<span></span>",
      fn,
      "journalEntry" + (selected ? " on" : ""),
      nav,
    );
    b.title = name + " · " + key;
    b.setAttribute("aria-label", name);
    nav.insertBefore(b, settings);
  }
}
function stall() {
  syncBag();
  const bag = state().bag,
    art = materialArt(),
    basket = [new Map(), new Map()];
  let mode = 0,
    cat = 0,
    queryShop = "",
    notice = "",
    dragged = null;
  const examples = [
    item(0),
    item(2),
    item(5),
    crystal("หมาป่า", "core_wolf", "ATK", 6, 1),
    crystal("ศิลา", "core_golem", "DEF", 9, 1),
  ];
  const tabsShop = inventoryGroups;
  const root = townWindow(0, "roShop");
  const bar = document.createElement("div");
  bar.className = "shopModes";
  root.parentElement
    .querySelector("header")
    .insertBefore(bar, root.parentElement.querySelector(".townButtons"));
  const modes = ["ซื้อ", "ขาย"].map((n, i) =>
    btn(
      n,
      () => {
        mode = i;
        cat = 0;
        queryShop = "";
        notice = "";
        draw();
      },
      "",
      bar,
    ),
  );
  function recordsForShop() {
    syncBag();
    const entries = goods.map((name, j) => ({
      id: "m" + j,
      j,
      name,
      image: art[j],
      group: groupOfGood(j),
      owned: hero.bag[j],
      price: prices[j],
      desc: records.find((r) => r[5] === j)[2],
    }));
    (mode ? bag : examples).forEach((x, j) => {
      if (!x || x.material != null) return;
      entries.push({
        id: "e" + j,
        x,
        j,
        name: x.name + (x.n ? " +" + x.n : ""),
        image: pic(x.img),
        group: x.key ? 2 : 1,
        owned: mode
          ? x.q
          : bag.reduce((s, y) => s + (y?.name === x.name ? y.q : 0), 0),
        price: x.key ? 65 : 80 + plus(x) * 2,
        desc: x.key ? x.key + " +" + x.value : keys[x.i] + " +" + plus(x),
        reason: x.lock ? "ล็อกอยู่" : x.core ? "ถอดแก่นก่อนขาย" : "",
      });
    });
    return entries
      .filter((e) => !mode || e.owned)
      .map((e) => ({
        ...e,
        price: mode ? Math.floor(e.price * 0.6) : e.price,
        max: mode ? e.owned : 99,
      }));
  }
  function draw() {
    const cart = basket[mode],
      data = recordsForShop(),
      items = data.filter((e) => cart.has(e.id)),
      op = mode ? "ขาย" : "ซื้อ";
    const total = items.reduce((n, e) => n + e.price * cart.get(e.id), 0),
      count = [...cart.values()].reduce((a, b) => a + b, 0);
    const space = items.reduce(
      (n, e) => n + (e.x ? (e.x.key ? 1 : cart.get(e.id)) : Number(!e.owned)),
      0,
    );
    const problem =
      !mode && total > hero.gold
        ? "เงินไม่พอ"
        : !mode && space > bag.filter((x) => !x).length
          ? "ช่องกระเป๋าไม่พอ"
          : "";
    modes.forEach((b, i) => {
      b.classList.toggle("on", i === mode);
      b.textContent =
        ["ซื้อ", "ขาย"][i] +
        (i !== mode && basket[i].size ? " (" + basket[i].size + ")" : "");
    });
    const old = root.querySelector(".wares")?.scrollTop || 0,
      prevCart = root.querySelector(".bill")?.scrollTop || 0;
    root.innerHTML =
      '<div class="counter"><section><h3>' +
      (mode ? "กระเป๋าของฉัน" : "สินค้าของพ่อค้า") +
      "<small>◆ " +
      hero.gold +
      ' ตำลึง</small></h3><div class="shopCats"></div><div class="wares"></div><div class="shopNote"></div></section><section class="dropZone"><h3>รายการ' +
      op +
      "<small>" +
      items.length +
      " รายการ　" +
      count +
      ' ชิ้น</small></h3><div class="bill"></div><div class="totalShop">' +
      info(mode ? "รับเงิน" : "รวมราคา", "◆ " + total + " ตำลึง") +
      info("เงินคงเหลือ", hero.gold + (mode ? total : -total) + " ตำลึง") +
      '</div></section></div><div class="shopEnd"><div role="status"></div></div>';
    const el = (c) => root.querySelector("." + c),
      left = el("wares"),
      right = el("bill"),
      drop = el("dropZone"),
      end = el("shopEnd");
    const note = el("shopNote");
    function describe(e) {
      note.textContent =
        e.name + "　·　" + e.desc + "　·　มี " + e.owned + " ชิ้น";
    }
    note.textContent = "คลิกหรือลากของไปทางขวาเพื่อเพิ่มรายการ";
    end.firstChild.textContent = problem || notice;
    tabsShop.forEach((n, i) =>
      btn(
        n,
        () => {
          cat = i;
          queryShop = "";
          left.scrollTop = 0;
          draw();
        },
        cat === i ? "on" : "",
        el("shopCats"),
      ),
    );
    const input = document.createElement("input");
    input.type = "search";
    input.placeholder = "ค้นหา";
    input.value = queryShop;
    el("shopCats").append(input);
    function change(e, q) {
      notice = "";
      if (q > e.max || e.reason) return;
      if (q <= 0) cart.delete(e.id);
      else cart.set(e.id, q);
      draw();
    }
    function list() {
      left.replaceChildren();
      data
        .filter(
          (e) => (!cat || cat === e.group) && e.name.includes(queryShop.trim()),
        )
        .forEach((e) => {
          const b = btn(
            e.image +
              "<div>" +
              e.name +
              "<small>" +
              (e.reason || e.desc) +
              "</small></div><em>" +
              (mode ? "× " + e.owned + "　" : "") +
              "◆ " +
              e.price +
              "</em>",
            () => change(e, (cart.get(e.id) || 0) + 1),
            cart.has(e.id) ? "picked" : "",
            left,
          );
          b.disabled = !!e.reason || cart.get(e.id) >= e.max;
          b.draggable = !b.disabled;
          b.title = e.reason || e.desc;
          b.onmouseenter = b.onfocus = () => describe(e);
          b.ondragstart = (ev) => {
            dragged = e;
            ev.dataTransfer.setData("text/plain", e.id);
            drop.classList.add("ready");
          };
          b.ondragend = () => {
            dragged = null;
            drop.classList.remove("ready");
          };
        });
      if (!left.children.length) left.innerHTML = empty("ไม่มีไอเทมในหมวดนี้");
    }
    input.oninput = () => {
      queryShop = input.value;
      list();
    };
    list();
    left.scrollTop = old;
    drop.ondragover = (ev) => {
      if (dragged) ev.preventDefault();
    };
    drop.ondrop = (ev) => {
      ev.preventDefault();
      if (dragged) {
        const e = dragged;
        dragged = null;
        change(e, (cart.get(e.id) || 0) + 1);
      }
    };
    if (!items.length)
      right.innerHTML =
        '<div class="emptyCart">' +
        inkIcon(
          "M3 6h4l3 15h15l4-12H8 M13 13h11 M13 17h10 M12 25h2v2h-2z M22 25h2v2h-2z",
        ) +
        "<p>ลากไอเทมมาวางที่นี่</p><small>หรือคลิกไอเทมทางซ้าย</small></div>";
    items.forEach((e) => {
      const qty = cart.get(e.id),
        r = document.createElement("div");
      right.append(r);
      r.innerHTML =
        e.image +
        "<div>" +
        e.name +
        "<small>◆ " +
        qty * e.price +
        "</small></div>";
      btn("−", () => change(e, qty - 1), "", r);
      const box = document.createElement("input");
      box.type = "number";
      box.min = 1;
      box.max = e.max;
      box.value = qty;
      box.ariaLabel = "จำนวน " + e.name;
      r.append(box);
      box.oninput = () => {
        const q = box.valueAsNumber;
        if (Number.isInteger(q) && q > 0 && q <= e.max) {
          cart.set(e.id, q);
          notice = "";
          draw();
          const next = el("bill").querySelectorAll("input")[items.indexOf(e)];
          next.focus();
        } else {
          end.lastElementChild.disabled = true;
          end.firstChild.textContent = "ระบุจำนวน 1 ถึง " + e.max;
        }
      };
      box.onblur = () => {
        if (box.isConnected) {
          box.value = cart.get(e.id);
          end.lastElementChild.disabled = !!problem;
          end.firstChild.textContent = problem || notice;
        }
      };
      btn("+", () => change(e, cart.get(e.id) + 1), "", r).disabled =
        qty >= e.max;
      btn("×", () => change(e, 0), "removeItem", r).title = "นำออกจากรายการ";
    });
    right.scrollTop = prevCart;
    btn(
      "ล้างรายการ",
      () => {
        cart.clear();
        notice = "";
        draw();
      },
      "",
      end,
    ).disabled = !items.length;
    btn(
      "ยืนยัน" + op,
      () => {
        items.forEach((e) => {
          const q = cart.get(e.id);
          if (!e.x) {
            if (mode) hero.bag[e.j] -= q;
            else obtain(e.j, q);
          } else if (mode) {
            e.x.q -= q;
            if (!e.x.q) bag[e.j] = null;
          } else if (e.x.key) storeItem({ ...e.x, q });
          else for (let k = 0; k < q; k++) storeItem({ ...e.x });
        });
        hero.gold += mode ? total : -total;
        notice = op + "สำเร็จ " + count + " ชิ้น　·　" + total + " ตำลึง";
        cart.clear();
        saveJourney();
        render();
        draw();
      },
      "on",
      end,
    ).disabled = !items.length || !!problem;
  }
  draw();
}
