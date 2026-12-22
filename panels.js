// Sword tree order, prerequisites and passives follow scripts/ui/hud/JobPreview.gd.
const jobNodes = [
  {
    name: "ฟันเมฆา",
    desc: "ฟาดคลื่นปราณกระบี่พุ่งเป็นเส้นตรงระยะกลาง ทะลุศัตรูเบื้องหน้า",
    role: "โจมตีหลัก",
    qi: 10,
    cd: 2,
    range: 96,
    icon: "sk_cloud_slash",
  },
  {
    name: "กระบี่ร่ายรำ",
    desc: "เร่งความเร็วฟาดกระบี่ต่อเนื่อง 3 จังหวะ แรงขึ้นตามขอบเขตของผู้ฝึกตน",
    role: "โจมตีหลัก (3 จังหวะ)",
    qi: 14,
    cd: 3,
    range: 52,
    icon: "sk_sword_dance",
  },
  {
    name: "เกราะปราณกระบี่",
    desc: "โคจรปราณกระบี่สร้างโล่ดูดซับความเสียหาย (22% Max HP) นาน 4 วินาที",
    role: "ป้องกัน (โล่ดูดซับ 4 วิ)",
    qi: 16,
    cd: 10,
    icon: "sk_sword_shield",
  },
  {
    name: "พายุกระบี่",
    desc: "หมุนกระบี่สร้างพายุปราณกวาดศัตรูรอบตัว 360 องศา",
    role: "กวาดหมู่",
    qi: 18,
    cd: 4.5,
    range: 68,
    icon: "sk_sword_storm",
  },
  {
    name: "กระบี่ตรึงร่าง",
    desc: "ปลดปล่อยคลื่นปราณตรึงศัตรูในระยะกลาง ลดความเร็วเคลื่อนที่ชั่วคราว",
    role: "ควบคุม (สโลว์)",
    qi: 14,
    cd: 7,
    range: 108,
    icon: "sk_sword_bind",
  },
  {
    name: "ดาวตกหมื่นคม",
    desc: "เร่งปราณฟันรัวดุจดาวตกใส่เป้าหมายเดียว สร้างความเสียหายเบิร์สต์สูงสุด",
    role: "เบิร์สต์เป้าเดียว",
    qi: 24,
    cd: 8,
    range: 56,
    icon: "sk_meteor_blades",
  },
  {
    name: "ค่ายกลกระบี่บิน",
    desc: "ร่ายค่ายกลกระบี่ลอยกลางอากาศ ระดมยิงศัตรูในอาณาเขตโดยอัตโนมัติ",
    role: "คุมพื้นที่",
    qi: 26,
    cd: 11,
    range: 110,
    icon: "sk_flying_array",
  },
  {
    name: "ลมแผ่ไกล",
    icon: "sk_cloud_step",
    desc: "เพิ่มระยะของพายุกระบี่ 6 หน่วยต่อขั้น",
  },
  {
    name: "ตรึงต่อเนื่อง",
    icon: "sk_iron_body",
    desc: "ลดคูลดาวน์กระบี่ตรึงร่าง 0.4 วินาทีต่อขั้น",
  },
];
const parentsOf = [[], [0], [0], [1], [2], [3, 4], [5], [3], [4]];
const required = [0, 2, 2, 3, 3, 3, 3, 1, 1];
function swordBoard() {
  if (!hero.swordTree) {
    const legacy = [0, 1, 4, 2, 5, 6, 3];
    const ranks = legacy.map((j) => hero.rank[j] || 0).concat(0, 0);
    const used = ranks.reduce((a, b) => a + b, 0);
    hero.swordTree = {
      ranks,
      keys: slots.map((j) => legacy.indexOf(j)),
      start: hero.job,
      initial: Math.max(13, used + 1),
    };
  }
  return hero.swordTree;
}
function swordLevel() {
  const s = swordBoard();
  return Math.min(46, s.initial + hero.job - s.start);
}
function available() {
  return swordLevel() - 1 - swordBoard().ranks.reduce((a, b) => a + b, 0);
}
function readyFor(j, r) {
  return !j || parentsOf[j].some((k) => r[k] >= required[j]);
}
function hudSkills() {
  const s = swordBoard();
  return s.keys.map((j) => [
    jobNodes[j].name,
    "assets/" + jobNodes[j].icon + ".png",
    s.ranks[j],
    jobNodes[j].cd - (j === 4 ? 0.4 * s.ranks[8] : 0),
  ]);
}
function assignKey(index, j = chosen) {
  const { ranks, keys } = swordBoard();
  if (!state().wear[0] && !hero.gear) return say("สวมกระบี่ก่อนจัดช่องลัด");
  if (j >= 7 || !ranks[j])
    return say(j >= 7 ? "ผลติดตัวทำงานอัตโนมัติ" : "เรียนท่านี้ก่อนจัดช่องลัด");
  const origin = keys.indexOf(j);
  [keys[origin], keys[index]] = [keys[index], keys[origin]];
  chosen = j;
  finish(jobNodes[j].name + "　·　ช่อง " + (index + 1));
}
window.addEventListener("keydown", (e) => {
  if (
    page === "K" &&
    !modal.children.length &&
    !e.altKey &&
    !e.ctrlKey &&
    !e.metaKey &&
    /^[1-7]$/.test(e.key)
  )
    assignKey(+e.key - 1);
});
function techniqueView() {
  const { ranks: r, keys } = swordBoard(),
    i = chosen,
    skill = jobNodes[i],
    left = available();
  const pos = [
    [418, 53],
    [235, 152],
    [601, 152],
    [235, 267],
    [601, 267],
    [418, 342],
    [418, 448],
    [80, 355],
    [756, 355],
  ];
  const lines = parentsOf
    .map((parents, j) =>
      parents
        .map((p) => {
          const [x, y] = pos[p],
            [u, v] = pos[j],
            lit = r[p] >= required[j];
          return (
            '<path d="M' +
            x +
            " " +
            y +
            " C" +
            x +
            " " +
            (y + v) / 2 +
            " " +
            u +
            " " +
            (y + v) / 2 +
            " " +
            u +
            " " +
            v +
            '" stroke="' +
            (lit ? "#83e6bb" : "#58756a") +
            '" stroke-width="3" fill="none" ' +
            (lit ? "" : 'stroke-dasharray="6 6"') +
            "/>"
          );
        })
        .join(""),
    )
    .join("");
  const nodes = jobNodes
    .map((s, j) => {
      const [x, y] = pos[j];
      return (
        '<button class="techNode ' +
        (readyFor(j, r) ? "open" : "locked") +
        (j === i ? " selected" : "") +
        (j > 6 ? " passive" : "") +
        '" data-node="' +
        j +
        '" style="left:' +
        x +
        "px;top:" +
        y +
        'px" aria-pressed="' +
        (j === i) +
        '" title="' +
        s.name +
        '">' +
        pic(s.icon) +
        "<b>" +
        r[j] +
        "</b><span>" +
        s.name +
        "</span></button>"
      );
    })
    .join("");
  const bindings = keys
    .map(
      (j, k) =>
        '<button data-bind="' +
        k +
        '" class="' +
        (i === j ? "on " : "") +
        (r[j] ? "" : "dim") +
        '" title="' +
        jobNodes[j].name +
        '">' +
        pic(jobNodes[j].icon) +
        "<b>" +
        (k + 1) +
        "</b></button>",
    )
    .join("");
  const copy = r.slice();
  copy[i]--;
  const blockReturn = copy.some((n, j) => n > 0 && !readyFor(j, copy));
  const need = parentsOf[i].map((j) => jobNodes[j].name).join(" หรือ ");
  const reason = !readyFor(i, r)
    ? "ต้องมี " + need + " ขั้น " + required[i]
    : r[i] === 5
      ? "เต็มขั้นแล้ว"
      : !left
        ? "แต้มไม่พอ"
        : r[i]
          ? "ใช้ 1 แต้มเพื่อเพิ่มขั้น"
          : "ใช้ 1 แต้มเพื่อเรียน";
  const detail =
    i >= 7
      ? info("เสริมท่า", jobNodes[i - 4].name) +
        info(
          "ผลปัจจุบัน",
          i === 7
            ? "ระยะ " + 6 * r[i] + " หน่วย"
            : "ลดคูลดาวน์ " + (0.4 * r[i]).toFixed(1) + " วิ",
        )
      : info("ใช้ปราณ", skill.qi) +
        info(
          "คูลดาวน์",
          Number((skill.cd - (i === 4 ? 0.4 * r[8] : 0)).toFixed(1)) + " วิ",
        ) +
        (skill.range
          ? info("ระยะ", skill.range + (i === 3 ? 6 * r[7] : 0))
          : "") +
        info("ช่องลัด", r[i] ? keys.indexOf(i) + 1 : "ยังไม่เรียน");
  main.className = "techPanel";
  main.innerHTML =
    "<article><header><h2>กระบี่วายุ</h2><span>Job " +
    swordLevel() +
    "　·　" +
    hero.xp +
    "%</span><b>แต้มคงเหลือ　" +
    left +
    "</b>" +
    act(
      "คืนทั้งหมด",
      () =>
        ask("คืนแต้มวิชา", "คืนแต้มทั้งหมดของกระบี่วายุ?", () => {
          r.fill(0);
          finish();
        }),
      false,
      !r.some(Boolean),
    ) +
    '</header><div class="treeStage"><svg viewBox="0 0 836 498">' +
    lines +
    "</svg>" +
    nodes +
    "</div><footer><div>ช่องลัด<small>ลากท่าหรือกด 1–7</small></div>" +
    bindings +
    "</footer></article><aside><small>" +
    (i >= 7 ? "ผลติดตัว" : skill.role) +
    "</small><h2>" +
    pic(skill.icon) +
    skill.name +
    "</h2><p>" +
    skill.desc +
    "</p>" +
    detail +
    '<div class="techActions">' +
    info("ขั้นวิชา", r[i] + " / 5") +
    "<p>" +
    reason +
    "</p>" +
    act(
      "คืนแต้ม",
      () => {
        r[i]--;
        finish();
      },
      false,
      !r[i] || blockReturn,
    ) +
    act(
      r[i] ? "เพิ่มขั้น" : "เรียนวิชา",
      () => {
        r[i]++;
        finish();
      },
      true,
      !readyFor(i, r) || !left || r[i] >= 5,
    ) +
    "</div></aside>";
  main.querySelectorAll("[data-node]").forEach((b, j) => {
    b.onclick = () => {
      chosen = j;
      render();
    };
    b.oncontextmenu = (e) => {
      e.preventDefault();
      dialog(
        jobNodes[j].name,
        jobNodes[j].desc +
          "<p>" +
          (j
            ? "ต้องมี " +
              parentsOf[j].map((p) => jobNodes[p].name).join(" หรือ ") +
              " ขั้น " +
              required[j]
            : "วิชาตั้งต้น") +
          "</p>",
      );
    };
    b.draggable = j < 7 && r[j] > 0;
    b.ondragstart = (e) => e.dataTransfer.setData("text/plain", "tech" + j);
  });
  main.querySelectorAll("[data-bind]").forEach((b, k) => {
    b.onclick = () => assignKey(k);
    b.ondragover = (e) => e.preventDefault();
    b.ondrop = (e) => {
      e.preventDefault();
      const m = /^tech([0-6])$/.exec(e.dataTransfer.getData("text/plain"));
      if (m) assignKey(k, +m[1]);
    };
  });
}
let bossChoice = 1;
function activityBoard() {
  const f = ui(),
    list = rewards(),
    pending = (i) => list[i][1] && !f["claim" + i];
  const ready = list.map((_, i) => i).filter(pending);
  const targets = [
    "เข้าสู่ยุทธภพ",
    "ป่าไผ่เขียว",
    "ป่าไผ่เขียว · ปราบหมาป่า 2 ตัวก่อน",
    "เมฆาเร้น · ลงชื่อเข้าร่วม",
  ];
  const detail = ["เยี่ยมยุทธภพ", "ล่าหมาป่า", "ปราบราชาหมาป่า", "ชุมนุมกิลด์"];
  const actNow = [null, () => travel(0), () => travel(0), () => go("Guild", 2)];
  function claim(ids) {
    const sum = ids.filter(pending).reduce((n, i) => {
      f["claim" + i] = true;
      return n + list[i][2];
    }, 0);
    hero.gold += sum;
    finish("ได้รับ " + sum + " ตำลึง");
  }
  const counts = [
    1,
    Math.min(2, hero.kills),
    Math.min(3, hero.boss),
    Number(!!f.joined),
  ];
  const limits = [1, 2, 3, 1];
  const cards = [[0, 1, 3], [2, 3], [], [0, 1, 2, 3]][tab]
    .map((i) => {
      const done = f["claim" + i];
      const label = done
        ? "รับแล้ว"
        : pending(i)
          ? "รับรางวัล"
          : i === 3
            ? "ลงชื่อ"
            : "ออกล่า";
      return (
        '<div class="taskRow">' +
        pic(["eq_jade", "core_wolf", "core_demon", "eq_cloak"][i]) +
        "<div><b>" +
        detail[i] +
        "</b><small>" +
        targets[i] +
        "</small></div><span>" +
        counts[i] +
        " / " +
        limits[i] +
        "</span><em>◆ " +
        list[i][2] +
        "</em>" +
        act(
          label,
          () => (pending(i) ? claim([i]) : actNow[i]()),
          pending(i),
          done,
        ) +
        "</div>"
      );
    })
    .join("");
  const bosses = ["12:00　ราชาหมาป่า", "18:00　อสูรศิลา", "21:00　ราชาหมาป่า"];
  const schedule = bosses
    .map(
      (title, i) =>
        '<div class="taskRow">' +
        act(
          title,
          () => {
            bossChoice = i;
            render();
          },
          bossChoice === i,
        ) +
        "<div>" +
        (i === 1 ? "หุบเขาอสูรศิลา" : "ป่าไผ่เขียว") +
        "</div>" +
        act(
          f["alert" + i] ? "ยกเลิกเตือน" : "เตือนฉัน",
          () => {
            f["alert" + i] = !f["alert" + i];
            bossChoice = i;
            finish("บันทึกการเตือนจำลอง");
          },
          !!f["alert" + i],
        ) +
        "</div>",
    )
    .join("");
  const timetable = tab === 2;
  const left = panel(
    pages.Events[tab + 1] + cash(),
    (timetable
      ? schedule + "<p>เวลาจำลอง · บันทึกการเตือนเฉพาะในตารางนี้</p>"
      : cards) +
      (tab === 0
        ? '<div class="taskRow">' +
          pic("wpn_sword") +
          "<div><b>งานสำนัก</b><small>ชื่อเสียงและแต้มผลงาน</small></div>" +
          linkTo("ดูภารกิจ", "Sect", 2) +
          "</div>"
        : ""),
  );
  const right = timetable
    ? panel(
        bosses[bossChoice],
        (bossChoice === 1
          ? artBox("Events", 1065, 242, 433, 338, 432, 330)
          : '<div class="jvista v0"></div>') +
          info("สถานที่", bossChoice === 1 ? "หุบเขาอสูรศิลา" : "ป่าไผ่เขียว") +
          "<p>" +
          linkTo("ปาร์ตี้", "Friends", 1) +
          (bossChoice === 1
            ? linkTo("ดูแผนที่", "Map")
            : act("ไปป่าไผ่", () => travel(0))) +
          "</p>",
      )
    : panel(
        "รางวัลพร้อมรับ",
        '<div class="rewardSeal">' +
          pic("eq_gourd") +
          "<strong>◆ " +
          ready.reduce((n, i) => n + list[i][2], 0) +
          " ตำลึง</strong></div>" +
          (ready.map((i) => info(detail[i], "◆ " + list[i][2])).join("") ||
            empty("ไม่มีรางวัลค้างรับ")) +
          "<p>" +
          act("รับทั้งหมด", () => claim(ready), true, !ready.length) +
          "</p>",
      );
  screen("1fr 475px", left, right);
  main.classList.add("boardPanel");
}
function schoolBoard() {
  const s = state(),
    f = ui(),
    ranks = ["ศิษย์นอก", "ศิษย์ใน", "ศิษย์เอก"];
  const gates = [0, 100, 200];
  s.fame ??= Math.max(s.rep, gates[s.guildRank - 1] || 0);
  const rank = gates.filter((n) => s.fame >= n).length - 1;
  const tasks = [
    ["ล่าหมาป่า", hero.kills, 2, () => travel(0), "sect"],
    ["หลอมกระบี่วายุ", hero.craft[0], 1, () => talkTown(2), "sectForge"],
    ["ปราบราชาหมาป่า", hero.boss, 1, () => travel(0), "sectBoss"],
  ];
  const taskList = tasks
    .map(([name, count, goal, visit, flag], i) => {
      const done = f[flag],
        ok = count >= goal;
      return (
        '<div class="taskRow">' +
        pic(["core_wolf", "wpn_sword", "core_demon"][i]) +
        "<div><b>" +
        name +
        "</b><small>ชื่อเสียง 40　·　ผลงาน 20</small></div><span>" +
        Math.min(count, goal) +
        " / " +
        goal +
        "</span>" +
        act(
          done
            ? "รับแล้ว"
            : ok
              ? "รับรางวัล"
              : i === 1
                ? "พบช่างหลิน"
                : "ออกล่า",
          () => {
            if (!ok) return visit();
            f[flag] = true;
            s.fame += 40;
            s.rep += 20;
            finish(
              rank < 2 && s.fame >= gates[rank + 1]
                ? "เลื่อนเป็น" + ranks[rank + 1]
                : "ได้รับชื่อเสียงและผลงาน",
            );
          },
          ok && !done,
          done,
        ) +
        "</div>"
      );
    })
    .join("");
  const stock = [1, 2, 5]
    .map((id, i) => {
      const cost = [5, 20, 10][i];
      return (
        '<div class="taskRow">' +
        materialArt()[id] +
        "<div><b>" +
        goods[id] +
        "</b><small>ในกระเป๋า " +
        hero.bag[id] +
        "</small></div>" +
        cost +
        " ผลงาน" +
        act(
          "แลก",
          () =>
            ask(
              "แลก " + goods[id],
              "ใช้ " + cost + " ผลงาน · คงเหลือ " + (s.rep - cost),
              () => {
                syncBag();
                if (!hero.bag[id] && !state().bag.includes(null))
                  return say("กระเป๋าเต็ม");
                s.rep -= cost;
                obtain(id);
                finish("รับ " + goods[id]);
              },
            ),
          false,
          s.rep < cost,
        ) +
        "</div>"
      );
    })
    .join("");
  const promotions = ranks
    .map(
      (name, i) =>
        '<div class="taskRow">' +
        artBox("Sect", 365 + i * 165, 583, 110, 105, 78, 75) +
        "<div><b>" +
        name +
        "</b><small>ชื่อเสียง " +
        gates[i] +
        "</small></div>" +
        (i === rank
          ? "ตำแหน่งปัจจุบัน"
          : i < rank
            ? "ผ่านแล้ว"
            : "อีก " + (gates[i] - s.fame)) +
        "</div>",
    )
    .join("");
  const left = [
    artBox("Sect", 300, 235, 910, 321, 850, 264) + taskList,
    promotions + "<p>เลื่อนตำแหน่งอัตโนมัติเมื่อชื่อเสียงถึงเกณฑ์</p>",
    taskList,
    stock,
  ][tab];
  screen(
    "1fr 390px",
    panel(pages.Sect[tab + 1], left),
    panel(
      "หลินเยว่",
      artBox("Sect", 365 + rank * 165, 583, 110, 105, 140, 134) +
        info("ระดับศิษย์", ranks[rank]) +
        info("ชื่อเสียงสะสม", s.fame) +
        (rank < 2
          ? meter(
              "สู่" + ranks[rank + 1],
              Math.floor(
                ((s.fame - gates[rank]) * 100) /
                  (gates[rank + 1] - gates[rank]),
              ),
            )
          : "<p>ถึงตำแหน่งสูงสุดในต้นแบบ</p>") +
        info("ผลงานที่ใช้ได้", s.rep) +
        "<p>แลกของด้วยแต้มผลงานได้โดยไม่เสียชื่อเสียง</p>" +
        linkTo("งานสำนัก", "Sect", 2) +
        linkTo("แลกของ", "Sect", 3),
    ),
  );
  main.classList.add("boardPanel");
}
