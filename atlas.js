// Existing indices are also used by quests, crafting and saved discoveries.
records.push(
  [
    "สัตว์อสูร",
    "หมูป่าเขี้ยวเหล็ก",
    "ลาดตระเวนตามชายป่า เมื่อเห็นเป้าหมายจะหยุดหันมองก่อนเลือกท่า",
    0,
    [0, 11],
  ],
  ["สัตว์อสูร", "ภูตศิลาหยก", "ร่างหินขนาดเล็ก เข้าประชิดเพื่อทุบพื้น", 1, [3]],
  ["สัตว์อสูร", "จิ้งจอกท้อ", "สังเกตปลายหางสีขาวและขนสีใบไม้แห้ง", 0, [4, 11]],

  [
    "แผนที่",
    locations[1],
    "เหมืองแร่เหล็กดำ มีภูตศิลาหยกอยู่ตามทางเดิน",
    1,
    [17, 3],
  ],
  [
    "แผนที่",
    "ลานฝึกยุทธ์",
    "ฝึกอ่านท่าขวิดและพุ่งชนของหมูป่าเขี้ยวเหล็ก",
    2,
    [16],
  ],
);
const atlasGroups = [
  ["มอนสเตอร์", [16, 0, 1, 17, 18]],
  ["ไอเทม", [2, 3, 4, 5, 6, 7, 9, 14]],
  ["เคล็ดวิชา", [15, 8]],
];
function groupForEntry(id) {
  return atlasGroups.find(([, ids]) => ids.includes(id))?.[0] || "มอนสเตอร์";
}
let atlasPose = 0,
  atlasPaused = false;
const atlasMonsters = {
  16: [
    "boar_b",
    "หลอมกายา · ระดับ 3–5",
    "ประชิด / พุ่งชน",
    "ลานฝึกยุทธ์",
    "หลบออกด้านข้างเมื่อมันก้มหน้า รอจนมันเบรกแล้วค่อยสวนกลับ",
  ],
  0: [
    "wolf",
    "หลอมกายา · ระดับ 6–9",
    "ไล่ล่าเป็นฝูง",
    "ป่าไผ่เขียว",
    "อย่ายืนให้ฝูงล้อม เว้นทางถอยแล้วรวบฝูงไว้ด้านเดียว",
  ],
  1: [
    "leader",
    "หลอมกายา · กลาง 1",
    "จ่าฝูง",
    "ป่าไผ่เขียว",
    "ล่าหมาป่า 2 ตัวเพื่อเรียกจ่าฝูง ระวังกรงเล็บด้านหน้า",
  ],
  17: [
    "jade",
    "หลอมกายา · ระดับ 5",
    "ประชิด / ทุบพื้น",
    "เหมืองเมฆาคราม",
    "ถอยพ้นระยะทุบแล้วเข้าประชิดระหว่างตั้งตัว",
  ],
  18: [
    "fox",
    "ยังไม่กำหนด",
    "โจมตีระยะใกล้",
    "ป่าไผ่เขียว",
    "คอยสังเกตจังหวะยกเท้าหน้าก่อนตวัดกรงเล็บ",
  ],
};
function atlasArt(id) {
  if (catalogItems[id]) return pic(catalogItems[id].icon);
  if (atlasMonsters[id])
    return (
      '<i class="specimen beast' +
      id +
      '" style="background-image:url(assets/' +
      atlasMonsters[id][0] +
      '.png)"></i>'
    );

  if (id === 13) return artBox("City", 271, 219, 887, 476, 412, 232);
  if (id === 19) return artBox("Map", 365, 262, 824, 458, 412, 232);
  if (id === 20) return artBox("Field", 460, 104, 848, 478, 412, 232);
  if (id === 11) return artBox("Field", 2, 415, 333, 227, 398, 271);
  if (id === 12) return artBox("Sect", 521, 248, 630, 294, 428, 211);
  if (id === 15 || id === 8)
    return '<i class="bookIcon b' + (id === 8 ? 1 : 0) + '"></i>';
  return (
    materialArt()[records[id][5]] ||
    pic({ 7: "eq_armor", 10: "sk_cloud_slash", 14: "eq_jade" }[id])
  );
}
function playAtlas() {
  const sprite = main.querySelector(
    ".atlasStage .beast16,.atlasStage .beast17",
  );
  if (!sprite) return;
  const stone = entry === 17;
  const frames = stone
    ? [[0, 9, 7]]
    : [
        [[0, 4, 4]],
        [
          [30, 6, 12],
          [0, 4, 4],
        ],
        [
          [16, 4, 5],
          [10, 6, 18],
          [20, 3, 12],
          [0, 4, 4],
        ],
      ][atlasPose];
  const columns = stone ? 3 : 6;
  const sequence = frames.flatMap(([start, n, speed]) =>
    Array.from({ length: n }, (_, i) => [start + i, 1000 / speed]),
  );
  let current = atlasPaused
    ? Number(main.dataset.poseFrame || 0) % sequence.length
    : 0;
  function tick() {
    if (!sprite.isConnected) return;
    main.dataset.poseFrame = current;
    const [idx, ms] = sequence[current];
    sprite.style.backgroundPosition =
      ((idx % columns) / (columns - 1)) * 100 +
      "% " +
      (Math.floor(idx / columns) / (columns - 1)) * 100 +
      "%";
    if (!atlasPaused) {
      current = (current + 1) % sequence.length;
      setTimeout(tick, ms);
    }
  }
  tick();
}
