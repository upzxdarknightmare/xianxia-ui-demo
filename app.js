const src = {
  Valley: "assets/CloudValley.png",
  D: "assets/D.png",
  Guild: "assets/Guild.png",
  Sect: "assets/Sect.png",
  Events: "assets/Events.png",
  Friends: "assets/Friends.png",
  Field: "assets/Field.png",
  Fashion: "assets/Fashion.png",
  N: "assets/N.png",
  N2: "assets/N2.png",
  M: "assets/M.png",
  M2: "assets/M2.png",
  K: "assets/K.png",
  Map: "assets/Map.png",
  City: "assets/City.png",
  Train: "assets/Train.png",
  Break: "assets/Break.png",
  core_wolf: "assets/core_wolf.png",
  wpn_sword: "assets/wpn_sword.png",
  sk_cloud_slash: "assets/sk_cloud_slash.png",
  sk_sword_dance: "assets/sk_sword_dance.png",
  sk_sword_storm: "assets/sk_sword_storm.png",
  sk_cloud_step: "assets/sk_cloud_step.png",
  sk_sword_shield: "assets/sk_sword_shield.png",
  sk_sword_bind: "assets/sk_sword_bind.png",
  sk_meteor_blades: "assets/sk_meteor_blades.png",
};
const $ = (s) => document.getElementById(s),
  app = $("app"),
  main = $("body"),
  nav = $("nav"),
  tabs = $("tabs"),
  modal = $("modal");
function resize() {
  app.style.transform =
    "translate(-50%,-50%) scale(" +
    Math.min(innerWidth / 1672, innerHeight / 941) +
    ")";
}
onresize = resize;
resize();
const pages = {
  D: ["ตัวละคร", "ตัวละคร"],
  N: ["บำเพ็ญ", "เคล็ดวิชา", "ตันเถียน"],
  K: ["วิชายุทธ์", "ผังวิชา"],
  Sect: ["สำนัก", "สำนักกระบี่", "ระดับศิษย์", "ภารกิจ", "ร้านค้าสำนัก"],
  Guild: ["กิลด์", "ภาพรวม", "สมาชิก", "กิจกรรม", "คลัง", "บริจาค"],
  Friends: ["เพื่อน", "เพื่อน", "ปาร์ตี้", "คำขอ", "บล็อก"],
  Events: ["กิจกรรม", "วันนี้", "รายสัปดาห์", "ตารางบอส", "รางวัล"],
  Map: ["แผนที่", "ภูมิภาค", "นครเมฆาคราม"],
  Settings: ["ตั้งค่า", "ภาพ", "การควบคุม", "ภาษา"],
};
let page = "Field",
  tab = 0,
  prev = {},
  hint = false,
  timer,
  gear = 0,
  selected = 0,
  bind = 0,
  slots = [0, 1, 2, 3, 4, 5, 6],
  vis = 35,
  showD = false,
  remind = false,
  historyStack = [];
const skills = [
    "ฟันเมฆา",
    "กระบี่ร่ายรำ",
    "พายุกระบี่",
    "ก้าวเมฆา",
    "เกราะปราณ",
    "กระบี่ตรึงร่าง",
    "ดาวตกหมื่นคม",
  ],
  icons = [
    "cloud_slash",
    "sword_dance",
    "sword_storm",
    "cloud_step",
    "sword_shield",
    "sword_bind",
    "meteor_blades",
  ];
function cut(k, sx, sy, sw, sh, x, y, w, h) {
  let a = w / sw,
    b = h / sh;
  return (
    '<div class="cut" style="left:' +
    x +
    "px;top:" +
    y +
    "px;width:" +
    w +
    "px;height:" +
    h +
    'px"><img draggable="false" alt="" src="' +
    src[k] +
    '" style="left:' +
    -sx * a +
    "px;top:" +
    -sy * b +
    "px;width:" +
    1672 * a +
    "px;height:" +
    941 * b +
    'px"></div>'
  );
}
function icon(n) {
  return '<img class="item" alt="" src="' + src[n] + '">';
}
function btn(label, fn, c = "", parent = main) {
  let b = document.createElement("button");
  b.innerHTML = label;
  b.className = c;
  b.onclick = fn;
  parent.append(b);
  return b;
}
function spot(x, y, w, h, name, fn, parent = main) {
  let b = btn("", fn, "spot" + (hint ? " mark" : ""), parent);
  b.title = name;
  b.setAttribute("aria-label", name);
  Object.assign(b.style, {
    left: x + "px",
    top: y + "px",
    width: w + "px",
    height: h + "px",
  });
  return b;
}
function say(s) {
  clearTimeout(timer);
  $("toast").textContent = s;
  timer = setTimeout(() => ($("toast").textContent = ""), 2200);
}
function dialog(title, html, actions = []) {
  modal.innerHTML =
    '<div class="panel"><h2>' +
    title +
    "</h2>" +
    html +
    '<div id="acts" class="row" style="margin-top:18px"></div></div>';
  btn("ปิด", dismiss, "", $("acts"));
  for (let [s, f] of actions) btn(s, f, "on", $("acts"));
}
function dismiss() {
  modal.innerHTML = "";
}
modal.onclick = (e) => {
  if (e.target === modal) dismiss();
};
function go(k, t = prev[k] ?? 0, save = true) {
  if(k==="Book"&&t===4){k="K";t=0} if(k==="K")t=0; if(k==="Book" && t===3 && window.talkTown)return talkTown(0);
  $("toast").textContent = "";
  dismiss();
  if (historyStack.length > 100) historyStack.shift();
  if (save && page !== "Field" && (page !== k || tab !== t))
    historyStack.push([page, tab]);
  page = k;
  tab = t;
  prev[k] = t;
  render();
}
function field() {
  dismiss();
  page = "Field";
  historyStack = [];
  render();
}
let expandedMenu=false;
$("windowSize").onclick=()=>{expandedMenu=!expandedMenu;updateFrame()};
function updateFrame(){
  document.body.classList.toggle("expandedMenu", expandedMenu);
  $("windowSize").textContent=expandedMenu?"ย่อหน้าต่าง":"ขยายหน้าต่าง";
  $("windowSize").setAttribute("aria-pressed",String(expandedMenu));
}
$("close").onclick = field;
$("open").onclick = () => go("D", 0);
let largeMenus=true, fashion=false;
function render() { document.querySelector(".hoverBox")?.remove();
  const full=page!=="Field" && largeMenus;
  document.body.classList.toggle("wideMenu",full);
  $("windowSize").hidden=page==="Field";
  $("art").dataset.title=pages[page]?.[0] ?? "คัมภีร์";
  $("art").dataset.page=page;
  if(parent!==window)parent.postMessage({demoPage:page,tab:page==="Field"?0:tab},"*");
  updateFrame();
  document.querySelectorAll("#art > .cut").forEach((n) => n.remove());
  let playing = page === "Field";
  $("art").hidden = playing;
  $("open").hidden = !playing;
  $("scene").innerHTML = cut(
    playing ? "Field" : "D",
    0,
    0,
    1672,
    941,
    0,
    0,
    1672,
    941,
  );
  $("tips").textContent = playing
    ? "I หรือ U เปิดหน้ารวม　·　ต้นแบบทดลองเมนู"
    : "I / U ตัวละคร　 N บำเพ็ญ　 M ตันเถียน　 K วิชา　 G กิลด์　 F เพื่อน　 J แผนที่　 H จุดกด　 Esc กลับ";
  $("hud").hidden = false;
  $("hud").inert = !playing;
  $("help").hidden = playing;
  $("open").hidden = true;
  $("tips").textContent = playing
    ? "คลิกพ่อค้าเฉินเพื่อสนทนา　·　J  แผนที่เมือง　·　I  กระเป๋า"
    : $("tips").textContent;
  if (page === "N" && !full) {
    $("hud").hidden = false;
    $("hud").style.pointerEvents = "none";
    $("art").style.background = "rgba(0,15,12,.24)";
    $("art").insertAdjacentHTML(
      "afterbegin",
      cut("D", 80, 119, 1442, 662, 80, 119, 1442, 662),
    );
    $("help").hidden = true;
  } else {
    $("hud").style.pointerEvents = "";
    $("art").style.background = "";
  }
  if(full){
    $("help").hidden=true;
    $("tips").textContent="N  เคล็ดวิชา　　 M  ตันเถียน　　 B  สารานุกรม　　 Esc  ย้อนกลับ";
  }
  if ($("fieldLinks")) $("fieldLinks").hidden=!playing;
  if (page !== "N" || tab !== 0) main.dataset.manual = "";
  if (playing) { $("tips").hidden=window.hudState?.().showTips===false;
    $("hud").focus();
    return;
  }
  window.focus();$("tips").hidden=false;
  nav.replaceChildren();
  tabs.replaceChildren();
  main.replaceChildren();
  main.className = "";

  Object.keys(pages).forEach((k, i) => {
    let s =
      i === 8
        ? "⚙　ตั้งค่า"
        : cut(
            i ? "D" : "Guild",
            96,
            [205, 267, 329, 390, 452, 513, 573, 632][i],
            180,
            59,
            0,
            0,
            180,
            60,
          );
    let b = btn(s + "<span></span>", () => go(k), k === page ? "on" : "", nav);
    b.title = pages[k][0];
    b.setAttribute("aria-label", b.title);
  });
  window.badges?.();window.journalNav?.();if(page==="Book")return journey();
  pages[page]
    .slice(1)
    .forEach((s, i) => btn(s, () => go(page, i), i === tab ? "on" : "", tabs));
  if(page==="K")btn("ฝึกในสนาม",()=>travel(0),"",tabs);
  if(window.renderV2?.())return; if (page === "N") return tab ? meridians() : manuals();
  draw();
  if(page==="K" && tab===1) enableSlotDrag();
  if(full && !main.classList.contains("custom")) fitArtwork();
}

// Keep image slices and their hit targets in one coordinate system.
function fitArtwork(){
  const sheet=document.createElement("div");
  sheet.className="artSheet";
  sheet.append(...main.childNodes);
  const heading=document.createElement("div");
  heading.className="sheetTitle";
  heading.textContent=pages[page][tab+1];
  const links=document.createElement("div");
  links.className="sheetLinks";
  const related={
   D:[["ร้านค้าและคลัง","Book",3],["โรงหลอม","Book",5],["ตลาดกลาง","Book",7]],
   K:[["ฝึก Job","Book",4],["จัดช่องลัด","K",1],["เคล็ดวิชา","N",0]],
   Sect:[["ภารกิจ","Sect",2],["ร้านค้าสำนัก","Sect",3],["ฝึก Job","Book",4]],
   Guild:[["สมาชิก","Guild",1],["กิจกรรม","Guild",2],["เพื่อน","Friends",0]],
   Friends:[["ปาร์ตี้","Friends",1],["คำขอ","Friends",2],["กิลด์","Guild",0]],
   Map:tab===1?[]:[["ภารกิจ","Book",1],["สารานุกรม","Book",0]],
   Events:[["ตารางบอส","Events",2],["แผนที่","Map",0],["ภารกิจ","Book",1]]
  };
  for(const [label,key,index] of related[page]||[]){
    if(key!==page || index!==tab)btn(label,()=>go(key,index),"",links);
  }
  if(page==="Map"&&tab===1)window.cityFooter?.(links);btn("จุดที่กดได้　H",()=>{hint=!hint;render()},hint?"on":"",links);
  main.className="artPage";
  main.append(heading,sheet,links);
}
function area(
  k,
  sx = 294,
  sy = 229,
  sw = 1214,
  sh = 530,
  x = 0,
  y = 0,
  w = 1214,
  h = 530,
) {
  main.insertAdjacentHTML("beforeend", cut(k, sx, sy, sw, sh, x, y, w, h));
}
function columns(a, b, w = "1fr 1fr") {
  main.className = "custom";
  main.innerHTML =
    '<div class="cols" style="grid-template-columns:' +
    w +
    '"><div class="box" id="left">' +
    a +
    '</div><div class="box" id="right">' +
    b +
    "</div></div>";
}
function lines(list) {
  return list
    .map(
      ([a, b]) =>
        '<div class="line"><span>' + a + "</span><b>" + b + "</b></div>",
    )
    .join("");
}
function list(title, items, summary, detail) {
  columns("<h2>" + title + "</h2>", "<h2>" + summary + "</h2>" + detail);
  items.forEach(([s, f]) => btn(s, f, "card", $("left")));
}
function searchItems() {
  dialog(
    "ค้นหาสิ่งของ",
    '<input id="find" placeholder="ชื่อสิ่งของ"><p id="matches"></p>',
  );
  let f = $("find");
  f.oninput = () => {
    $("matches").textContent =
      [
        "กระบี่เมฆาคราม",
        "ทวน",
        "ยาฟื้นพลัง",
        "ยาฟื้นปราณ",
        "ยันต์",
        "หยก",
        "แก่นอสูรศิลา",
        "แก่นผนึกหมาป่า",
        "แก่นอสูร",
        "เครื่องประดับ",
      ]
        .filter((v) => v.includes(f.value))
        .join(" · ") || "ไม่พบสิ่งของ";
  };
  f.oninput();
  f.focus();
}
function inspect(core) {
  dialog(
    core ? "แก่นผนึกหมาป่า" : "กระบี่เมฆาคราม +4",
    '<div class="row">' +
      icon(core ? "core_wolf" : "wpn_sword") +
      (core
        ? "AGI +4　ความเร็วโจมตี +8%"
        : "ปฐพี　ช่องผนึกว่าง " + (2 - gear) + " / 2") +
      "</div><p>" +
      (core
        ? "เมื่อโจมตีปกติโดน มีโอกาส 10% ปล่อยคลื่นโจมตี 35%"
        : "STR +2　DEX +3　LUK +1") +
      "</p>",
    gear ? [] : [["ฝังแก่น", socket]],
  );
}
function socket() {
  dialog(
    "ฝังแก่นอสูร",
    '<div class="row">' +
      icon("wpn_sword") +
      "กระบี่เมฆาคราม +4　← " +
      icon("core_wolf") +
      "</div>" +
      lines([
        ["ASPD", "176 → 178"],
        ["FLEE", "150 → 154"],
      ]) +
      '<p style="color:#ffab85">ฝังแล้วถอดคืนไม่ได้</p>',
    [
      [
        "ทดลองยืนยัน",
        () => {
          gear = 1;
          dismiss();
          say("ตัวอย่างผลฝังแก่นสำเร็จ · ASPD 178　FLEE 154");
        },
      ],
    ],
  );
}

function draw() {
  let id = page + tab;
  if (["D0", "Guild0", "Sect0", "Events0", "Friends0"].includes(id)) {
    area(page);
    if (id === "D0") {
      if(fashion){
        main.insertAdjacentHTML("beforeend",'<div class="outfitPanel"></div>');
        area("Fashion",117,293,448,338,330,112,387,292);
        btn("เปิดตู้เสื้อผ้า",()=>{
          dialog("ตู้เสื้อผ้า",'<div class="wardrobeArt">'+cut("Fashion",1128,330,440,316,0,0,376,270)+'</div><p>ตัวอย่างชุดและเครื่องประดับ</p>');
        },"wardrobeButton");
      }
      const switcher=document.createElement("div");
      switcher.className="outfitTabs";
      main.append(switcher);
      ["สวมใส่","แฟชั่น"].forEach((title,i)=>btn(title,()=>{fashion=!!i;render()},fashion===!!i?"on":"",switcher));
      spot(746, 110, 60, 60, "ดูกระบี่", () => inspect(false));
      spot(1148, 110, 59, 60, "ดูแก่น", () => inspect(true));
      if(!fashion) spot(337, 98, 60, 60, "อาวุธที่สวม", () => inspect(false));
      spot(26, 446, 274, 31, "ความเร็วโจมตี", () =>
        say("ASPD 178 · 2.27 ครั้งต่อวินาที"),
      );
      spot(912, 465, 281, 51, "ค้นหาของ", searchItems);
    }
    if (id === "Events0") {
      spot(1000, 450, 192, 55, "ดูแผนที่", () => go("Map", 0));
      spot(778, 450, 206, 55, "แจ้งเตือน", () => {
        remind = !remind;
        say(remind ? "เลือกเตือนบอสในต้นแบบแล้ว" : "ยกเลิกการเตือนแล้ว");
      });
    }
    if (id === "Guild0")
      spot(920, 422, 225, 66, "เลือกเพื่อน", () => go("Friends", 0));
    if (id === "Sect0")
      spot(980, 398, 190, 52, "ดูภารกิจ", () => go("Sect", 2));
    if (id === "Friends0")
      spot(1030, 28, 173, 55, "ปาร์ตี้", () => go("Friends", 1));
    return;
  }
  switch (id) {
    case "D1":
      area("D", 621, 230, 401, 529, 0, 0, 400, 530);
      area("D", 297, 232, 313, 526, 412, 0, 341, 530);
      main.insertAdjacentHTML(
        "beforeend",
        '<div style="position:absolute;left:780px;top:30px;width:390px"><h2>รายละเอียดการต่อสู้</h2>' +
          lines([
            ["โจมตีต่อวินาที", "2.27"],
            ["โอกาสคริติคอล", "17.25%"],
            ["น้ำหนัก", "700 / 2,618"],
            ["ความเร็วโจมตี", "178"],
          ]) +
          '<p class="muted">ค่าสถานะหลักเพิ่มอัตโนมัติตามระดับ</p><button onclick="go(\'N\',1)">ดูตันเถียน</button></div>',
      );
      break;
    case "K0":
      area("K", 342, 179, 990, 567, 145, 0, 924, 530);
      spot(750, 287, 310, 98, "จัดช่องลัด", () => go("K", 1));
      break;
    case "K1":
      columns(
        '<h2>เลือกวิชา</h2><div id="skillList" style="display:grid;grid-template-columns:1fr 1fr;gap:9px"></div>',
        '<h2>จัดช่องลัด</h2><p class="row">' +
          icon("sk_" + icons[bind]) +
          skills[bind] +
          "</p><p>เลือกเลขช่องที่จะวางวิชา</p>",
        "1.1fr 1fr",
      );
      skills.forEach((v, i) =>
        btn(
          icon("sk_" + icons[i]) + v,
          () => {
            bind = i;
            render();
          },
          "row " + (i === bind ? "on" : ""),
          $("skillList"),
        ),
      );
      slots.forEach(
        (v, i) =>
          (btn(
            icon("sk_" + icons[v]) + "<br>" + (i + 1),
            () => {
              let old = slots.indexOf(bind);
              slots[old] = v;
              slots[i] = bind; saveJourney();
              render();
            },
            "",
            $("right"),
          ).style.padding = "6px 9px"),
      );
      break;
    case "Map0":
      area("Map", 296, 245, 1087, 542, 71, 0, 1070, 530);
      spot(510, 211, 190, 164, "นครเมฆาคราม", () => go("Map", 1));
      break;
    case "Map1":
      area("City", 226, 197, 1224, 514, 0, 8, 1214, 512); window.cityTargets?.();
      break;
    case "Guild1":
      area("Guild", 309, 337, 820, 382, 0, 47, 930, 437);
      main.insertAdjacentHTML(
        "beforeend",
        '<div style="position:absolute;left:965px;top:100px"><h2>เมฆาเร้น</h2><p>สมาชิก 28 / 40</p><button onclick="go(\'Friends\',0)">เชิญเพื่อน</button></div>',
      );
      break;
    case "Guild2":
      list(
        "กิจกรรมกิลด์",
        [
          ["ล่าบอสประจำวัน", () => go("Events", 2)],
          ["นัดหมายสมาชิก", () => go("Guild", 1)],
        ],
        "หุบเขาอสูรศิลา",
        lines([
          ["เวลา", "18:00"],
          ["สมาชิก", "28 / 40"],
        ]),
      );
      break;
    case "Guild3":
    case "Guild4":
      columns(
        "<h2>คลังกิลด์</h2>" +
          lines([
            ["หินเสริมพลัง", "12"],
            ["โอสถ", "24"],
            ["เงิน", "28,000 ตำลึง"],
          ]),
        '<h2>บริจาค</h2><p>จำนวนเงินในกระเป๋า 12,350 ตำลึง</p><input type="number" value="100" min="1" max="12350"> ตำลึง<br><br><button onclick="say(\'จำลองเท่านั้น ไม่มีการหักเงินจริง\')">ทดลองบริจาค</button>',
      );
      break;
    case "Sect1":
      area("Sect", 295, 228, 1211, 529);
      spot(980, 398, 190, 52, "ดูภารกิจ", () => go("Sect", 2));
      break;
    case "Sect2":
      list(
        "ภารกิจสำนัก",
        [
          ["ฝึกกระบี่กับหุ่นไม้　2 / 5", () => say("ลานฝึกยุทธ์")],
          ["สำรวจป่าไผ่หมอกจาง", () => go("Map", 0)],
        ],
        "เงื่อนไขเลื่อนระดับ",
        lines([
          ["แต้มสำนัก", "320 / 500"],
          ["ภารกิจ", "2 / 3"],
        ]),
      );
      break;
    case "Sect3":
      columns(
        "<h2>ร้านค้าสำนัก</h2>" +
          lines([
            ["โอสถ", "50 แต้ม"],
            ["หินเสริมพลัง", "100 แต้ม"],
          ]),
        "<h2>แต้มสำนัก 320</h2><p>ตัวอย่างรายการแลกของ</p>",
      );
      break;
    case "Friends1":
    case "Friends2":
    case "Friends3":
      columns(
        "<h2>" +
          pages.Friends[tab + 1] +
          "</h2>" +
          (tab === 1
            ? lines([
                ["หลินเยว่", "หัวหน้ากลุ่ม"],
                ["ชิงหลัว", "รอตอบรับ"],
              ])
            : "ยังไม่มีรายการ"),
        "<h2>เพื่อนออนไลน์</h2>" +
          lines([
            ["ชิงหลัว", "ป่าไผ่หมอก"],
            ["ไป๋อวิ๋น", "ลานฝึกยุทธ์"],
          ]) +
          "<br><button onclick=\"go('Friends',0)\">กลับไปสนทนา</button>",
      );
      break;
    case "Events1":
    case "Events3":
      list(
        tab === 1 ? "กิจกรรมประจำสัปดาห์" : "รางวัลกิจกรรม",
        [
          ["ล่าบอส　1 / 3", () => go("Events", 2)],
          ["ภารกิจสำนัก　2 / 3", () => go("Sect", 2)],
        ],
        "รางวัลตัวอย่าง",
        lines([
          ["โอสถ", "× 2"],
          ["เงิน", "500 ตำลึง"],
        ]),
      );
      break;
    case "Events2":
      area("Events");
      main.insertAdjacentHTML(
        "beforeend",
        '<div style="position:absolute;top:10px;left:86px;width:560px;background:#052321;color:#f4d283;font-size:27px;text-align:center">ตารางบอสประจำวัน</div>',
      );
      spot(1000, 450, 195, 55, "ดูแผนที่", () => go("Map", 0));
      spot(778, 450, 206, 55, "แจ้งเตือน", () =>
        say("จำลองแจ้งเตือนบอส 18:00"),
      );
      break;
    case "Settings0":
      columns(
        '<h2>การแสดงผล</h2><button onclick="document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()">สลับเต็มจอ</button>',
        '<h2>การมองเห็น</h2><p>เอฟเฟกต์ผู้เล่นอื่น　<b id="val">' +
          vis +
          '%</b></p><input type="range" value="' +
          vis +
          '" oninput="vis=this.value;$(\'val\').textContent=vis+\'%\'"><p><label><input type="checkbox" ' +
          (showD ? "checked" : "") +
          ' onchange="showD=this.checked"> ตัวเลขความเสียหายของผู้เล่นอื่น</label></p>',
      );
      break;
    case "Settings1":
      columns(
        "<h2>คีย์ลัด</h2>" +
          lines([
            ["ตัวละครและกระเป๋า", "U / I"],
            ["เคล็ดบำเพ็ญ", "N"],
            ["ตันเถียน", "M"],
            ["วิชายุทธ์", "K"],
          ]),
        "<h2>เมนูอื่น</h2>" +
          lines([
            ["กิลด์", "G"],
            ["เพื่อน", "F"],
            ["แผนที่", "J"],
            ["กลับ", "Esc"],
          ]),
      );
      break;
    case "Settings2":
      columns(
        '<h2>ภาษา</h2><button class="on">ภาษาไทย</button>',
        "<h2>ตัวอย่าง</h2>ยินดีต้อนรับสู่ลานฝึกยุทธ์",
      );
      break;
  }
}
main.oncontextmenu = (e) => {
  e.preventDefault();
  if (e.target.matches("button.spot")) e.target.click();
};
onkeydown = (e) => {
  let k = e.key.toLowerCase();
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (k === "escape") {
    if (modal.children.length) {dismiss();if(page==="Field")$("hud").focus()}
    else if(page==="Book"&&tab===0&&guideTrail.length)guideBack();else if (historyStack.length) go(...historyStack.pop(), false);
    else if (page === "Field") go("D", 0);
    else field();
    return;
  }
  if (["INPUT","SELECT"].includes(e.target.tagName) || modal.children.length) return;
  if (k === "h") {
    hint = !hint;
    render();
    return;
  }
  let t = {
    b: ["Book", 0],
    q: ["Book", 1],
    u: ["D", 0],
    i: ["D", 0],
    n: ["N", 0],
    m: ["N", 1],
    k: ["K", 0],
    j: ["Map", 0],
    f: ["Friends", 0],
    g: ["Guild", 0],
  }[k];
  if (t) go(...t);
};
render();

$("help").onclick = () =>
  dialog(
    "ทดลองเมนูหลินเยว่",
    '<p>เลือกหมวดทางซ้าย แล้วสลับแท็บด้านบน</p><p>ลองคลิกขวาที่กระบี่ +4 หรือแก่นสีเขียวในกระเป๋า หรือลองเปิดกิจกรรมแล้วเลือกดูแผนที่</p><p>กด H เพื่อดูจุดที่ทดลองได้ และ Esc เพื่อย้อนกลับ</p><p class="muted">ต้นแบบ UI สำหรับพีซี B เปิดคัมภีร์ ข้อมูลทดลองและช่องลัดเก็บในเบราว์เซอร์ บางปุ่มเป็นภาพตัวอย่าง</p>',
    [
      [
        "แสดงจุดกด",
        () => {
          hint = true;
          dismiss();
          render();
        },
      ],
    ],
  );
window.addEventListener("message", (e) => {
  if (e.source !== $("hud").contentWindow || page !== "Field" || modal.children.length) return;
  if(e.data==="party-menu")go("Friends",1);else if(e.data==="cultivation"){ main.dataset.manual=hero.training;go("N",0) }
  else if (e.data === "break") breakPreview();
  else if (/^key-[qbnumkjifg]$/.test(e.data))
    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: e.data.slice(4) }),
    );
});



