// Standalone demo. All player data stays in the current browser.
const chapters = ["สารานุกรม","ภารกิจ","เครื่องมือทดสอบวัตถุดิบ","ร้านค้าและคลัง","ฝึก Job","โรงหลอม","ความสำเร็จ","ตลาดกลาง"];
const journal = btn("B　สารานุกรม",()=>go("Book",0),"",app);
journal.id="journal";
const locations=["ป่าไผ่เขียว","เหมืองเมฆาคราม","นครเมฆาคราม"];
const goods=["เขี้ยวหมาป่า","เหล็กดำ","แก่นวายุ","หญ้าน้ำค้าง","กระบี่วายุ","โอสถคืนปราณ"];
const prices=[12,15,40,6,135,18];
const recipes=[[2,3,1,0],[0,0,0,2]];
const records=[
 ["สัตว์อสูร","หมาป่าวายุ","ล่าเป็นฝูงตามชายป่า • กัดและหอนเรียกพวก",0,[2,5]],
 ["จ้าวอสูร","ราชาหมาป่า","ปรากฏเมื่อล่าหมาป่าครบ 2 ตัว • กรงเล็บลม",0,[5,2]],
 ["วัตถุดิบ",goods[0],"ใช้ทำด้ามกระบี่วายุ",0,[0,6],0],
 ["แร่",goods[1],"แร่เนื้อแข็งสำหรับหลอมอาวุธ",1,[6],1],
 ["สมุนไพร",goods[3],"เก็บได้ริมลำธาร ใช้ต้มโอสถ",0,[9],3],
 ["แก่นอสูร",goods[2],"วัตถุดิบหลอมกระบี่ ได้จากราชาหมาป่า",0,[1,6],2],
 ["อาวุธ",goods[4],"พลังโจมตี +18 • ผลิตที่โรงหลอม",2,[2,3,5],4],
 ["เครื่องสวมใส่","เสื้อคลุมศิษย์","เครื่องแต่งกายประจำสำนักกระบี่",2,[12]],
 ["เคล็ดบำเพ็ญ","กายามังกร","เพิ่มพลังชีวิตตามระดับเคล็ดที่ใช้งาน",2,[12]],
 ["โอสถ",goods[5],"ปรุงจากหญ้าน้ำค้าง 2 ต้น",2,[4],5],
 ["วิชายุทธ์","ฟันเมฆา","ท่ากระบี่พื้นฐาน ปลดล็อกกระบี่ร่ายรำและเกราะปราณ",2,[12]],
 ["ภูมิสถาน",locations[0],"แนวไผ่ริมลำธาร มีทั้งสมุนไพรและสัตว์อสูร",0,[0,1,4]],
 ["สำนัก","สำนักกระบี่","ถ่ายทอดกระบวนท่ากระบี่และการเดินปราณ",2,[10,7]],
 ["บุคคลสำคัญ","ช่างหลิน","รับหลอมอาวุธและสอนศิษย์ใหม่",2,[6]],
 ["สมบัติวิเศษ","หยกประจำสำนัก","หลักฐานแห่งการผ่านบททดสอบช่างหลิน",2,[13]],
 ["เคล็ดบำเพ็ญ","กระบี่วายุ","เพิ่มความเร็วโจมตีตามระดับเคล็ดที่ใช้งาน",2,[10]],
];
const fresh=()=>({bag:Array(6).fill(0),bank:Array(6).fill(0),gold:120,quest:0,kills:0,boss:0,
 seen:[0,6,7,8,10,11,12,13,15],craft:[0,0],rank:Array(7).fill(0),job:1,xp:0,main:5,exp:0,
 active:0,training:1,books:[1250,1074],title:"",orders:[],nodes:[],gear:false});
const saveKey="linyue.journey.1";
let hero=fresh(),place=0,entry=0,category="ทั้งหมด",query="",trade=0,chosen=0,formula=0;
try {
 const data=JSON.parse(localStorage.getItem(saveKey));
 if(data){ hero=data.hero; slots=data.slots; }
} catch { say("โหมดชั่วคราว • เปิดที่เก็บข้อมูลเพื่อบันทึก"); }
function saveJourney(){
 try { localStorage.setItem(saveKey,JSON.stringify({hero,slots})); }
 catch { say("เบราว์เซอร์ปิดการบันทึก • ค่าจะหายเมื่อโหลดใหม่"); }
 syncHud();
}
function finish(msg){
 dismiss(); saveJourney(); render(); if(msg) say(msg);
}
function reveal(id){if(!hero.seen.includes(id)) hero.seen.push(id);}
function obtain(i,n=1){hero.bag[i]+=n;reveal(records.findIndex(r=>r[5]===i));}
function travel(i){place=i;go("Book",2);}
function readEntry(i){
 entry=i;category="ทั้งหมด";query="";go("Book",0);
}
const handlers=[];
function action(label,fn,on=false,off=false){
 const id=handlers.push(fn)-1;
 return `<button data-act="${id}" class="${on?"on":""}" ${off?"disabled":""}>${label}</button>`;
}
main.addEventListener("click",e=>{
 const b=e.target.closest("[data-act]");
 if(b) handlers[+b.dataset.act]();
});
const link=(i)=>action(records[i][1],()=>readEntry(i));
const row=(name,value)=>`<div class="jline"><span>${name}</span><strong>${value}</strong></div>`;
const meter=(name,n)=>row(name,n+"%")+`<div class="jbar"><i style="width:${n}%"></i></div>`;
function layout(title,body,aside){
 main.className="journey";
 main.innerHTML=`<section><h2>${title}</h2>${body}</section><aside>${aside}</aside>`;
}
function journey(){
 handlers.length=0;
 const group=[0,1,6].includes(tab)?[1,0,6]:[3,5,7].includes(tab)?[3,5,7]:[tab];
 $("art").dataset.title=tab===2?"ทดสอบ":chapters[tab];
 group.forEach(i=>btn(chapters[i],()=>go("Book",i),tab===i?"on":"",tabs));
 if(tab===4)btn("จัดช่องลัด",()=>go("K",1),"",tabs);
 tabs.insertAdjacentHTML("beforeend",`<span class="jstatus">${hero.title||"หลินเยว่"}　·　หลอมกายา ขั้นกลาง ${hero.main}　 Job ${hero.job}　 ◆ ${hero.gold} ตำลึง</span>`);
 btn("เริ่มใหม่",()=>dialog("เริ่มการทดลองใหม่","ล้างเฉพาะข้อมูลทดลองในคัมภีร์และช่องลัด?",[["ยืนยัน",()=>{
 hero=fresh();slots=skills.map((_,i)=>i);place=chosen=formula=trade=0;finish("เริ่มต้นใหม่");
 }]]),"",tabs);
 $("tips").textContent="Q ภารกิจ　·　B สารานุกรม　·　ข้อมูลทดลองบันทึกในเบราว์เซอร์　·　Esc ย้อนกลับ";
 [catalog,quest,explore,shop,jobTree,forge,awards,market][tab]();
}
function catalog(){
 const cats=["ทั้งหมด",...new Set(records.map(r=>r[0]))];
 const [kind,name,desc,loc,refs,item]=records[entry];
 const seen=hero.seen.includes(entry);
 const shortcut={6:5,9:5,10:4,13:1}[entry];
 const art={5:"core_wolf",6:"wpn_sword",10:"sk_cloud_slash"}[entry];
 layout("คัมภีร์หมื่นสรรพสิ่ง　"+hero.seen.length+" / "+records.length,
 `<div class="jtools"><select id="jcat">${cats.map(c=>`<option ${category===c?"selected":""}>${c}</option>`).join("")}</select>
 <input id="jsearch" placeholder="ค้นหาชื่อหรือหมวด" aria-label="ค้นหาคัมภีร์"></div>
 <div class="jgrid">${records.map(([k,n],i)=>action(`<small>${k}</small><br>${hero.seen.includes(i)?n:"???  ·  "+locations[records[i][3]]}`,()=>{entry=i;render()},i===entry)).join("")}</div>`,
 `<small>${kind}　/　${seen?"ค้นพบแล้ว":"ยังไม่ค้นพบ"}</small><h2>${seen?name:"???"}</h2>
 ${art&&seen?icon(art):""}<p>${seen?desc:"สำรวจแหล่งที่ระบุ หรือรับสิ่งของเพื่อบันทึกข้อมูล"}</p>
 ${item!=null?row("ในกระเป๋า",hero.bag[item]):""}
 ${row("ถิ่นที่พบ",locations[loc])}
 ${action("แผนที่โลก",()=>go("Map",0))}
 ${shortcut!=null?action(chapters[shortcut],()=>go("Book",shortcut)):""}
 ${kind==="เคล็ดบำเพ็ญ"?action("บำเพ็ญ",()=>{main.dataset.manual=entry===8?"1":"0";go("N",0)}):""}
 <p>รายการที่เกี่ยวข้อง</p>${refs.map(link).join("")}`);
 const filter=()=>{
  let count=0;
  main.querySelectorAll(".jgrid button").forEach((b,i)=>{
   const [k,n]=records[i]; b.hidden=!(category==="ทั้งหมด"||category===k)||!(k+n).includes(query.trim());
   if(!b.hidden)count++;
  });
  main.querySelector(".jgrid").classList.toggle("empty",!count);
 };
 $("jsearch").value=query; $("jsearch").oninput=e=>{query=e.target.value;filter()};
 $("jcat").onchange=e=>{category=e.target.value;filter()};filter();
}
function quest(){
 const q=hero.quest;
 layout("บันทึกการเดินทาง　·　กระบี่เล่มแรก",
 `<p>นครเมฆาคราม　 /　 โรงหลอม</p><h2>ช่างหลิน</h2>
 <blockquote>“${["อยากได้กระบี่คู่กายหรือ? ลองหาเหล็กดำกับเขี้ยวหมาป่ามา แล้วข้าจะสอนหลอมเอง","เตรียมเขี้ยวหมาป่า 2 ชิ้น เหล็กดำ 3 ก้อน และแก่นวายุ 1 ชิ้น แล้วหลอมกระบี่ที่โรงหลอม","กระบี่เล่มนี้เป็นของเจ้า เก็บหยกชิ้นนี้ไว้เป็นหลักฐานด้วย"][q]}”</blockquote>
 ${q===0?action("รับภารกิจ",()=>{hero.quest=1;finish("รับภารกิจแล้ว")},true):
 q===1?action("ส่งงานให้ช่างหลิน",()=>{hero.quest=2;hero.gold+=100;reveal(14);finish("ได้รับหยกและ 100 ตำลึง")},true,!hero.craft[0]):link(14)}
 ${action("ซื้อวัตถุดิบ",()=>go("Book",3))}${action("เปิดโรงหลอม",()=>go("Book",5))}`,
 `<h2>${["พร้อมรับ","กำลังทำ","เสร็จแล้ว"][q]}</h2>${row("หลอมกระบี่วายุ",Math.min(1,hero.craft[0])+" / 1")}
 <p>รางวัล　100 ตำลึง + หยกประจำสำนัก</p><p>แหล่งวัตถุดิบ</p>${[2,3,5].map(link).join("")}`);
}
function gain(){
 hero.exp=Math.min(100,hero.exp+10);hero.xp+=25;hero.books[hero.training]+=13;
 if(hero.exp>=100 && hero.main<9){hero.exp-=100;hero.main++}
 if(hero.xp>=100){hero.xp-=100;hero.job++}
}
function explore(){
 const acts=[
 [["ล่าหมาป่า",0,1,0],["ท้าราชาหมาป่า",2,1,1],["เก็บหญ้าน้ำค้าง",3,2,4]],
 [["ขุดเหล็กดำ",1,3,3]],[]][place];
 layout("จำลองวัตถุดิบ　/　"+locations[place],
 locations.map((n,i)=>action(n,()=>travel(i),place===i)).join("")+
 `<div class="jvista v${place}"><strong>${locations[place]}</strong></div>`+
 acts.map(([label,i,n,id])=>action(label,()=>{
  if(id===0)hero.kills++;if(id===1)hero.boss++;
  reveal(id);obtain(i,n);gain();finish("ได้รับ "+goods[i]+" × "+n+"　·　Main +10　Job +25　เคล็ด +13");
 },false,id===1&&hero.kills<2)).join("")+
 (place===2?[1,3,5,7].map(i=>action(chapters[i],()=>go("Book",i))).join(""):"")+
 (place===0?row("ล่าหมาป่าเพื่อเปิดบอส",Math.min(2,hero.kills)+" / 2"):""),
 progress()+goods.slice(0,4).map((n,i)=>row(n,hero.bag[i])).join("")+action("ไปโรงหลอม",()=>go("Book",5),true));
}
function progress(){
 const v=hero.books[hero.training];
 return meter("Main · ขั้นกลาง "+hero.main,hero.exp)+meter("Job Lv."+hero.job,hero.xp)+meter(["กระบี่วายุ","กายามังกร"][hero.training]+" Lv."+Math.floor(v/100),v%100);
}
function inventory(){
 return goods.map((n,i)=>row(action(n,()=>{trade=i;render()},trade===i),hero.bag[i]+"　/　"+hero.bank[i])).join("");
}
function shop(){
 const i=trade,p=prices[i],v=Math.floor(p*.6);
 layout("ร้านช่างหลิน　　　　　　　　กระเป๋า / คลัง",inventory(),
 `<h2>${goods[i]}</h2>${row("ราคาซื้อ / ขาย",p+" / "+v)}
 ${action("ซื้อ 1",()=>{hero.gold-=p;obtain(i);finish("ซื้อแล้ว")},true,hero.gold<p)}
 ${action("ขาย 1",()=>{hero.gold+=v;hero.bag[i]--;finish("ขายแล้ว")},false,!hero.bag[i])}
 <p>คลังส่วนตัว</p>
 ${action("ฝาก",()=>{hero.bag[i]--;hero.bank[i]++;finish()},false,!hero.bag[i])}
 ${action("ถอน",()=>{hero.bank[i]--;hero.bag[i]++;finish()},false,!hero.bank[i])}
 <p>${action("เปิดตลาด",()=>go("Book",7))}${action("ดูแหล่งที่มา",()=>readEntry(records.findIndex(r=>r[5]===i)))}</p>
 ${i===4?action(hero.gear?"ถอดกระบี่":"สวมกระบี่",()=>{hero.bag[4]+=hero.gear?1:-1;hero.gear=!hero.gear;finish()},true,!hero.gear&&!hero.bag[4]):""}`);
}
function market(){
 const i=trade,p=Math.floor(prices[i]*.8);
 layout("ตลาดจำลอง　·　เลือกของเพื่อตั้งขาย",inventory(),
 `<h2>${goods[i]}　× ${hero.bag[i]}</h2>${action("ตั้งขาย "+p+" ตำลึง",()=>{hero.bag[i]--;hero.orders.push(i);finish()},true,!hero.bag[i]||hero.orders.length>=3)}
 <p>รายการของฉัน　${hero.orders.length} / 3</p>`+
 hero.orders.map((g,j)=>row(goods[g],action("จำลองขาย",()=>{hero.orders.splice(j,1);hero.gold+=Math.floor(prices[g]*.8);finish("รับเงินแล้ว")})+action("ถอน",()=>{hero.orders.splice(j,1);obtain(g);finish()}))).join(""));
}
function forge(){
 const req=recipes[formula],ok=req.every((n,i)=>n<=hero.bag[i]);
 layout("โรงหลอมและเตาโอสถ",
 [4,5].map((g,i)=>action(goods[g],()=>{formula=i;render()},formula===i)).join("")+
 "<p>กดชื่อวัตถุดิบเพื่อดูแหล่งที่มา</p>"+
 req.map((n,i)=>n?row(link([2,3,5,4][i]),hero.bag[i]+" / "+n):"").join("")+
 action("ซื้อวัตถุดิบ",()=>go("Book",3)),
 `<h2>${goods[4+formula]}</h2>${formula?"หญ้าน้ำค้างต้มในเตาโอสถ":icon("wpn_sword")+" พลังโจมตี +18"}
 ${row("ผลิตแล้ว",hero.craft[formula])}
 ${action(ok?"ผลิต 1 ชิ้น":"วัตถุดิบไม่ครบ",()=>{
 req.forEach((n,i)=>hero.bag[i]-=n);hero.craft[formula]++;obtain(4+formula); finish("ผลิตสำเร็จ");
 },true,!ok)}
 <p>${action("กลับหาช่างหลิน",()=>go("Book",1))}${action("ดูกระเป๋า",()=>{trade=4+formula;go("Book",3)})}</p>`);
}
function awards(){
 const list=[["ผู้บุกเบิก","สำรวจหนึ่งครั้ง",hero.exp||hero.main>5],["ผู้พิชิตป่าไผ่","ปราบราชาหมาป่า",hero.boss],["ศิษย์ช่างหลิน","ส่งภารกิจกระบี่เล่มแรก",hero.quest===2],["นักปรุงยา","ผลิตโอสถ",hero.craft[1]],["ผู้รอบรู้","ค้นพบครบ 16 รายการ",hero.seen.length===records.length]];
 layout("ทำเนียบความสำเร็จ　"+list.filter(a=>a[2]).length+" / "+list.length,
 list.map(([n,d,ok])=>row(n+"　·　"+d,action(ok?hero.title===n?"ถอดฉายา":"ใช้ฉายา":"ยังไม่สำเร็จ",()=>{hero.title=hero.title===n?"":n;finish()},hero.title===n,!ok))).join(""),
 "<h2>"+(hero.title||"ยังไม่ใช้ฉายา")+"</h2><p>ฉายาจะแสดงบนหัวหน้าคัมภีร์ ไม่มีโบนัสค่าสถานะ</p>"+row("หมาป่าที่ล่า",hero.kills)+row("จ้าวอสูร",hero.boss)+row("ค้นพบแล้ว",hero.seen.length));
}
const before=[-1,0,1,1,0,4,4];
const effects=["คลื่นกระบี่แนวตรง","ฟันต่อเนื่อง 3 ครั้ง","กวาดศัตรูรอบตัว","พุ่งฟันเป้าหมาย","สร้างโล่ป้องกัน","ตรึงศัตรู","โจมตีเป้าหมายเดียว"];
function jobTree(){
 const i=chosen,p=before[i],r=hero.rank,left=hero.job+4-r.reduce((a,b)=>a+b,0),locked=p>=0&&r[p]<2;
 const node=j=>action(icon("sk_"+icons[j])+"<br>"+skills[j]+" "+r[j]+"/3",()=>{chosen=j;render()},i===j);
 layout("ผังวิชา　·　แต้ม Job คงเหลือ "+left,
 '<div class="jtree">'+[0,1,4,2,3,5,6].map(node).join("")+"</div>"+
 action("คืนแต้ม",()=>{r.fill(0);finish()})+action("จัดช่องลัด",()=>go("K",1))+action("ฝึกเคล็ดวิชา",()=>go("N",0)),
 `<h2>${skills[i]}　${r[i]} / 3</h2><p>${effects[i]}</p>
 ${row(i===4?"โล่":"พลังท่า",r[i]?100+r[i]*20+"%":"ยังไม่เรียน")}
 <p>${p<0?"วิชาตั้งต้น":"ต้องมี "+skills[p]+" ระดับ 2"}</p>
 ${action("เพิ่มระดับ",()=>{r[i]++;finish()},true,locked||!left||r[i]>=3)}
 ${meter("Job Lv."+hero.job,hero.xp)}${row("โจมตีรวม",stats().atk)}<small>คลิกขวาที่วิชาเพื่อดูระดับถัดไป</small>`);
 main.querySelectorAll(".jtree button").forEach((b,k)=>{
 const j=[0,1,4,2,3,5,6][k];
 b.oncontextmenu=e=>{e.preventDefault();dialog(skills[j],effects[j]+" · "+(r[j]===3?"เต็มระดับ":"ระดับถัดไป "+(120+r[j]*20)+"%"))};
 });
}
function syncHud(){
 const v=hero.books[hero.training];
 $("hud").contentWindow.postMessage({type:"training",hp:stats().hp,qi:stats().QI,main:hero.main,exp:hero.exp,xp:hero.xp,job:hero.job,dragon:hero.training===1,name:hero.training?"กายามังกร":"กระบี่วายุ",v,slots:slots.map(i=>[skills[i],src["sk_"+icons[i]],hero.rank[i]])},"*");
}
$("hud").addEventListener("load",syncHud);
function enableSlotDrag(){
 let moving=null;
 main.querySelectorAll("#skillList button").forEach((b,i)=>{
  b.draggable=true;
  b.ondragstart=e=>{moving=i;e.dataTransfer.setData("text/plain",skills[i])};
  b.ondragend=()=>moving=null;
 });
 main.querySelectorAll("#right button").forEach(b=>{
  b.ondragover=e=>{if(moving!==null)e.preventDefault()};
  b.ondrop=e=>{e.preventDefault();if(moving!==null){bind=moving;b.click()}};
 });
}

const bookNames=["กระบี่วายุ","กายามังกร"];
const branches=[
 ["VIT","HP",40,[[370,254],[350,243],[329,231]]],
 ["STR","ATK",5,[[396,240],[396,218],[396,196]]],
 ["AGI","ASPD",4,[[422,254],[442,243],[464,231]]],
 ["DEX","HIT",5,[[423,281],[442,294],[464,306]]],
 ["INT","QI",15,[[396,298],[396,321],[396,343]]],
 ["LUK","CRIT",1,[[370,283],[350,294],[329,306]]]
];
const pointLimit=9;
// Demo tuning only. Each bonus is counted once, from the active manual.
const arts=[
 {origin:"สำนักกระบี่", nature:"ปราณหยิน · อ่อนพลิ้ว", affinity:"ฟันเมฆา · กระบี่ร่ายรำ",
  growth:{ASPD:1,HIT:2,QI:3}, passive:"ลมตามคม",
  effect:n=>"โจมตีด้วยกระบี่ครบ 3 ครั้งใน 5 วิ เพิ่มความเร็วโจมตี "+n+"% นาน 4 วิ"},
 {origin:"วิชานอกสำนัก", nature:"ปราณหยาง · แข็งแกร่ง", affinity:"เกราะปราณ · กระบี่ตรึงร่าง",
  growth:{HP:12,ATK:1,QI:2}, passive:"เกล็ดมังกร",
  effect:n=>"เมื่อ HP ต่ำกว่า 40% ลดความเสียหายที่ได้รับ "+n+"% นาน 5 วิ"}
];
const power=lv=>lv>=15?12:lv>=10?8:lv>=5?4:0;
function stats(active=hero.active,lv=Math.floor(hero.books[active]/100)){
 const s={HP:500,ATK:100+(hero.gear?18:0),ASPD:150,HIT:100,QI:141,CRIT:5};
 for(const [key,rate] of Object.entries(arts[active].growth))s[key]+=rate*lv;
 for(const id of hero.nodes){
  const [,stat,bonus]=branches[id%6];
  s[stat]+=bonus;
 }
 return {...s,atk:s.ATK,hp:s.HP};
}
function manuals(){
 handlers.length=0;
 const current=hero.active, i=Number(main.dataset.manual||current);
 const level=Math.floor(hero.books[i]/100), name=bookNames[i], art=arts[i];
 const status=j=>[j===current?"ใช้งาน":"",j===hero.training?"กำลังฝึก":""].filter(Boolean).join(" · ")||"เรียนแล้ว";
 const keys=["HP","QI","ATK","HIT","ASPD"];
 const compare=j=>{
  const a=stats(),b=stats(j);
  return `<small>ค่ารวมเมื่อเปลี่ยนจาก ${bookNames[current]}</small><h2>${bookNames[j]} · Lv.${Math.floor(hero.books[j]/100)}</h2>`+
   keys.map(k=>row(k,a[k]+" → "+b[k]+(a[k]===b[k]?"":` <span class="${b[k]>a[k]?"plus":"minus"}">(${b[k]>a[k]?"+":""}${b[k]-a[k]})</span>`))).join("")+
   `<p>${arts[current].passive} → ${arts[j].passive}</p><small>${arts[j].effect(power(Math.floor(hero.books[j]/100)))}</small>`;
 };
 const next=[5,10,15].find(x=>x>level);
 const total=stats(i), pct=hero.books[i]%100;
 main.className="journey library";
 main.innerHTML=`<section><h2>เคล็ดที่เรียนแล้ว</h2>
 ${bookNames.map((n,j)=>action(`<i class="bookIcon b${j}"></i><span>${n}<small>Lv.${Math.floor(hero.books[j]/100)} · ${status(j)}</small></span>`,()=>{main.dataset.manual=j;render()},i===j)).join("")}
 <div class="bookHint">ชี้เคล็ดอื่นเพื่อเทียบกับ<br>เคล็ดที่ใช้งานอยู่</div></section>
 <article><h2>${name}</h2><small>${art.origin}　·　${art.nature}</small>
 <div class="scrollArt art${i}"></div>
 ${meter("ระดับ "+level+"　→　"+(level+1),pct)}
 <small>ต้องใช้ EXP เคล็ดอีก ${100-pct} เพื่อเลื่อนระดับ</small>
 <div class="bookActions">${action(i===current?"ใช้งานอยู่":"ใช้งาน",()=>{hero.active=i;finish("ใช้ "+name)},false,i===current)}
 ${action(i===hero.training?"กำลังฝึก":"เริ่มฝึก",()=>{hero.training=i;finish("ส่ง EXP ให้ "+name)},true,i===hero.training)}</div></article>
 <aside><h2>ผลเมื่อเดินปราณ</h2>
 <table><thead><tr><th>โบนัส</th><th>Lv.${level}</th><th>Lv.${level+1}</th><th>เพิ่ม</th><th>รวมเมื่อใช้</th></tr></thead><tbody>
 ${Object.entries(art.growth).map(([k,v])=>`<tr><th>${k}</th><td>+${v*level}</td><td>+${v*(level+1)}</td><td>+${v}</td><td>${total[k]}</td></tr>`).join("")}
 </tbody></table>
 <h3>${art.passive}　<small>ผลพิเศษตัวอย่าง</small></h3>
 <p>${art.effect(power(level))}</p>
 <small>${next?"ระดับ "+next+" เพิ่มเป็น "+power(next)+"%":"ผลพิเศษถึงขั้นสูงสุด"}　·　คูลดาวน์ 15 วิ</small>
 <div class="affinity">ท่าที่เข้ากัน　${art.affinity}</div>
 </aside><footer>กำลังฝึก　<strong>${bookNames[hero.training]}</strong>　·　ระดับ ${Math.floor(hero.books[hero.training]/100)}　 ${hero.books[hero.training]%100}%
 ${action("ทดลองฝึก +13 EXP",()=>{gain();finish(hero.exp===100?"กลับสนามเพื่อทะลวงขั้น":"เพิ่ม Main 10 · Job 25 · เคล็ด 13")})}</footer>
 <div id="bookCompare" role="tooltip" hidden>${compare(1-current)}</div>`;
 const tip=$("bookCompare");
 const other=main.querySelectorAll("section button")[1-current];
 other.onmouseenter=other.onfocus=()=>{tip.hidden=false};
 other.onmouseleave=other.onblur=()=>{tip.hidden=true};
}

let point=0,zoom=1;
function meridians(){
 handlers.length=0;
 const [label,key,bonus]=branches[point%6];
 const rank=Math.floor(point/6)+1;
 const has=id=>hero.nodes.includes(id);
 const used=has(point), blocked=rank>1&&!has(point-6);
 const remaining=pointLimit-hero.nodes.length;
 const previous=$("meridianPort");
 const offset=previous?[previous.scrollLeft,previous.scrollTop]:[0,0];
 main.className="journey meridians";
 const dots=branches.map(([n,k,v,coords],j)=>coords.map(([x,y],l)=>{
  const id=j+6*l;
  return `<button class="orbPoint ${has(id)?"lit":""} ${id===point?"chosen":""}" style="left:${(x-201)*2}px;top:${(y-109)*2}px" data-point="${id}" title="${n} ${l+1} · ${k} +${v}" aria-label="${n} ${l+1}" aria-pressed="${has(id)}"></button>`;
 }).join("")).join("");
 main.innerHTML=`<div class="portFrame"><div id="meridianPort"><div id="zoomSpace"><div id="meridianBoard">${dots}</div></div></div>
 <div class="zoomControls">${action("−",()=>scaleBy(-.25))} ${action("100%",()=>scaleBy(1-zoom))} ${action("+",()=>scaleBy(.25))}</div></div>
 <aside><h2>ตันเถียน　·　เส้นลมปราณ</h2>
 ${row("แต้มคงเหลือ",remaining+" / "+pointLimit)}
 <p>${label}　·　จุดที่ ${rank} / 3</p>
 ${row(key,stats()[key]+" → "+(stats()[key]+(used?-bonus:bonus)))}
 <p>${used?(has(point+6)?"คืนจุดถัดไปก่อน":"เปิดแล้ว · คืนได้ 1 แต้ม"):blocked?"เปิดจุดที่ "+(rank-1)+" ก่อน":remaining?"ใช้ 1 แต้ม":"แต้มไม่พอ"}</p>
 ${action(used?"คืนจุดนี้":"เปิดจุด",()=>{
 hero.nodes=used?hero.nodes.filter(v=>v!==point):hero.nodes.concat(point);finish();
 },true,used?has(point+6):blocked||!remaining)}
 ${action("คืนทั้งหมด",()=>{hero.nodes=[];finish()},false,!hero.nodes.length)}
 <p><small>เลือกจุดจากกลางผังออกไปตามเส้น<br>ใช้ล้อเมาส์ซูม แล้วลากเพื่อเลื่อนผัง</small></p></aside>`;
 const port=$("meridianPort"), board=$("meridianBoard");
 function scaleBy(delta){
  const x=(port.scrollLeft+port.clientWidth/2)/zoom,y=(port.scrollTop+port.clientHeight/2)/zoom;
  zoom=Math.max(1,Math.min(2,zoom+delta));
  const w=port.clientWidth, h=port.clientHeight;
  const fit=Math.min(w/780,h/636);
  board.style.transform="translateX("+((w-780*fit)*zoom/2)+"px) scale("+(zoom*fit)+")";
  $("zoomSpace").style.cssText="width:"+w*zoom+"px;height:"+h*zoom+"px";
  port.scrollTo(x*zoom-port.clientWidth/2,y*zoom-port.clientHeight/2);
 }
 scaleBy(0);port.scrollTo(...offset);
 port.onwheel=e=>{e.preventDefault();scaleBy(e.deltaY>0?-.25:.25)};
 port.onpointerdown=e=>{if(e.target===board)port.setPointerCapture(e.pointerId)};
 port.onpointermove=e=>{if(port.hasPointerCapture(e.pointerId))port.scrollBy(-e.movementX,-e.movementY)};
 board.querySelectorAll("button").forEach(b=>b.onclick=()=>{point=+b.dataset.point;render()});
}
function breakPreview(){
 if(hero.main!==9||hero.exp!==100)return;
 dialog("ทะลวงขอบเขต",row("หลอมกายา","ขั้นกลาง 9 → ขั้นปลาย 1")+row("Main EXP","100%")+"<p>ตัวอย่างก่อนทะลวงขั้น · เดโมสิ้นสุดที่ขั้นกลาง 9</p>");
}
syncHud();
if (location.hash === "#manual") go("N",0);
// The standalone size preview can switch screens without resetting the demo.
if(parent!==window){
 const screens={Field:["สนาม","HUD"],...pages,Book:["เมนูเพิ่มเติม",...chapters]};
 const sendScreens=()=>parent.postMessage({demoPage:page,tab:page==="Field"?0:tab,menu:screens},"*");
 window.addEventListener("message",e=>{
  if(e.source!==parent)return;
  if(e.data==="list-pages")return sendScreens();
  if(typeof e.data?.navigate!=="string")return;
  const [key,idx]=e.data.navigate.split("/");
  if(!Object.hasOwn(screens,key)||!/^\d+$/.test(idx)||!screens[key][Number(idx)+1])return;
  if(key==="Field")field();else go(key,Number(idx));
 });
 sendScreens();
}
