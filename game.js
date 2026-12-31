
const MEMBERS = [
 {id:"uni",name:"아야츠노 유니",unit:"1기 · EVERYS",world:"별빛 유리정원",tag:"WORLD 01",subtitle:"STARRY GLASS GARDEN",theme:"theme-ice",accent:"#b7a5ff",monster:"유리별 정령",enemy:"✧",enemyColor:"#a9b8ff"},
 {id:"huya",name:"사키하네 후야",unit:"1기 · EVERYS",world:"바람의 종착역",tag:"WORLD 02",subtitle:"WINDY TERMINAL",theme:"theme-forest",accent:"#8bd6c2",monster:"바람깃 토끼",enemy:"❋",enemyColor:"#a4d7c2"},
 {id:"hina",name:"시라유키 히나",unit:"2기 · UNIVERSE",world:"설원의 달빛 호수",tag:"WORLD 03",subtitle:"MOONLIT SNOWFIELD",theme:"theme-ice",accent:"#a8d5ff",monster:"눈송이 슬라임",enemy:"❄",enemyColor:"#a7d9ff"},
 {id:"mashiro",name:"네네코 마시로",unit:"2기 · UNIVERSE",world:"구름 고양이 마을",tag:"WORLD 04",subtitle:"CLOUD CAT VILLAGE",theme:"theme-sakura",accent:"#f5b5d5",monster:"솜구름 냥이",enemy:"♡",enemyColor:"#f2b6d4"},
 {id:"lize",name:"아카네 리제",unit:"2기 · UNIVERSE",world:"황혼의 장미성",tag:"WORLD 05",subtitle:"TWILIGHT ROSE CASTLE",theme:"theme-sunset",accent:"#e88a9e",monster:"장미 가시정령",enemy:"✿",enemyColor:"#e78ca8"},
 {id:"tabi",name:"아라하시 타비",unit:"2기 · UNIVERSE",world:"푸른 파도의 항구",tag:"WORLD 06",subtitle:"AZURE WAVE PORT",theme:"theme-neon",accent:"#83d4ed",monster:"물방울 해파리",enemy:"◉",enemyColor:"#8edcf0"},
 {id:"shibuki",name:"텐코 시부키",unit:"3기 · Cliché",world:"장난감 축제 거리",tag:"WORLD 07",subtitle:"TOY PARADE STREET",theme:"theme-sunset",accent:"#f1c37c",monster:"깡총 장난감",enemy:"★",enemyColor:"#f1c37c"},
 {id:"rin",name:"아오쿠모 린",unit:"3기 · Cliché",world:"푸른 안개 숲",tag:"WORLD 08",subtitle:"BLUE MIST FOREST",theme:"theme-forest",accent:"#8cc9bd",monster:"안개 버섯",enemy:"✿",enemyColor:"#9acbb6"},
 {id:"nana",name:"하나코 나나",unit:"3기 · Cliché",world:"벚꽃 편지마을",tag:"WORLD 09",subtitle:"SAKURA LETTER TOWN",theme:"theme-sakura",accent:"#f4aaca",monster:"꽃잎 요정",enemy:"❀",enemyColor:"#f2a8cb"},
 {id:"riko",name:"유즈하 리코",unit:"3기 · Cliché",world:"꿈결 사탕궁전",tag:"WORLD 10",subtitle:"CANDY DREAM PALACE",theme:"theme-sunset",accent:"#e9a7d9",monster:"젤리 푸딩",enemy:"●",enemyColor:"#e9a7d9"},
 {id:"toa",name:"시즈키 토아",unit:"4기 · ABYSS",world:"심해의 별빛도시",tag:"WORLD 11",subtitle:"ABYSSAL STAR CITY",theme:"theme-neon",accent:"#86c8e8",monster:"심해 발광체",enemy:"✦",enemyColor:"#85d6ed"},
 {id:"rang",name:"코가네 랑",unit:"4기 · ABYSS",world:"황금 모래시계 사막",tag:"WORLD 12",subtitle:"GOLDEN HOUR DESERT",theme:"theme-sunset",accent:"#e9c17c",monster:"모래시계 정령",enemy:"⌛",enemyColor:"#e8c17b"},
 {id:"hiyori",name:"하나요 히요리",unit:"4기 · ABYSS",world:"새벽의 꽃언덕",tag:"WORLD 13",subtitle:"DAWN BLOSSOM HILL",theme:"theme-forest",accent:"#b6d99a",monster:"새벽 꽃망울",enemy:"❀",enemyColor:"#b6d99a"},
 {id:"meri",name:"토키노 메리",unit:"4기 · ABYSS",world:"시간의 별시계탑",tag:"WORLD 14",subtitle:"CHRONO STAR TOWER",theme:"theme-cosmos",accent:"#c0a8f3",monster:"시계태엽 요정",enemy:"◷",enemyColor:"#c0a8f3"}
];

const RARITIES = [
 {name:"일반",weight:65},
 {name:"레어",weight:25},
 {name:"에픽",weight:8},
 {name:"레전더리",weight:2}
];

const SAVE_KEY = "stellive_survivors_save_v2";

const freshSave = () => ({
 coins:1000,
 gems:0,
 cards:{},
 levels:{},
 exp:{},
 kills:0,
 owned:{}
});

let save = loadSave();
let currentScreen = "home";
let selectedMember = null;
let activeFilter = "all";
let battle = null;
let gameTimer = null;
let toastTimer = null;

function loadSave(){
 try {
  return {...freshSave(),...JSON.parse(localStorage.getItem(SAVE_KEY)||"{}")};
 } catch {
  return freshSave();
 }
}

function persist(){
 localStorage.setItem(SAVE_KEY,JSON.stringify(save));
 updateHeader();
 renderHome();
}

function updateHeader(){
 document.getElementById("coin-count").textContent=save.coins.toLocaleString();
 document.getElementById("gem-count").textContent=save.gems;
}

function levelOf(id){
 return save.levels[id]||1;
}

function expOf(id){
 return save.exp[id]||0;
}

function cardOf(id){
 return save.cards[id]||{count:0,rank:0,rarity:"일반"};
}

function rarityRoll(){
 const n=Math.random()*100;
 if(n<65)return "일반";
 if(n<90)return "레어";
 if(n<98)return "에픽";
 return "레전더리";
}

function go(screen){
 stopBattleLoop();

 if(screen==="battle"&&!selectedMember)return;

 currentScreen=screen;

 document.querySelectorAll(".screen").forEach(s=>{
  s.classList.toggle("active",s.id===screen+"-screen");
 });

 document.querySelectorAll(".nav-item").forEach(b=>{
  b.classList.toggle("active",b.dataset.go===screen);
 });

 if(screen==="home")renderHome();
 if(screen==="members")renderMembers();
 if(screen==="cards")renderCards();
 if(screen==="battle")startBattle();

 window.scrollTo({top:0,behavior:"smooth"});
}

document.querySelectorAll("[data-go]").forEach(b=>{
 b.addEventListener("click",()=>go(b.dataset.go));
});

document.getElementById("nav-pack").addEventListener("click",openPack);
document.getElementById("open-pack-top").addEventListener("click",openPack);

function openPack(){
 document.getElementById("draw-result").textContent="";
 document.getElementById("pack-modal").hidden=false;
}

document.querySelectorAll("[data-close]").forEach(b=>{
 b.addEventListener("click",()=>{
  document.getElementById(b.dataset.close).hidden=true;
 });
});

document.getElementById("draw-one").addEventListener("click",drawCard);

function drawCard(){
 if(save.coins<100){
  document.getElementById("draw-result").textContent="코인이 부족해!";
  return;
 }

 save.coins-=100;

 const m=MEMBERS[Math.floor(Math.random()*MEMBERS.length)];
 const rarity=rarityRoll();

 let c=cardOf(m.id);
 c.count++;
 c.rarity=rarity;

 save.cards[m.id]=c;
 save.owned[m.id]=true;

 persist();

 document.getElementById("draw-result").textContent=
  `${rarity} · ${m.name} 카드 획득! 보유 ${c.count}장`;

 renderMembers();
 renderCards();
}

function renderHome(){
 const ids=Object.keys(save.owned||{}).filter(id=>save.owned[id]);

 document.getElementById("owned-count").textContent=ids.length+" / 14";

 document.getElementById("best-level").textContent=
  "Lv. "+Math.max(1,...Object.values(save.levels));

 document.getElementById("total-kills").textContent=save.kills;
}

function renderMembers(){
 const grid=document.getElementById("member-grid");
 grid.innerHTML="";

 MEMBERS
 .filter(m=>activeFilter==="all"||m.unit.startsWith(activeFilter))
 .forEach(m=>{
  const owned=cardOf(m.id).count>0;
  const el=document.createElement("article");

  el.className="member-card";
  el.style.setProperty("--accent",m.accent);

  el.innerHTML=`
   ${owned?'<span class="owned-chip">보유</span>':""}
   <div class="unit">${m.unit}</div>
   <div class="member-avatar">
    <div class="avatar-orbit">
     <span class="avatar-letter">${m.name.slice(0,1)}</span>
    </div>
   </div>
   <h3>${m.name}</h3>
   <div class="world-mini">⌖ ${m.world}</div>
  `;

  el.addEventListener("click",()=>selectMember(m));
  grid.appendChild(el);
 });
}

document.getElementById("generation-filters").addEventListener("click",e=>{
 const b=e.target.closest("[data-filter]");
 if(!b)return;

 activeFilter=b.dataset.filter;

 document.querySelectorAll(".filter").forEach(x=>{
  x.classList.toggle("active",x===b);
 });

 renderMembers();
});

function selectMember(m){
 if(!save.owned[m.id]){
  showNotice(`
   <span class="eyebrow">CARD REQUIRED</span>
   <h2>아직 만나지 못한 멤버야.</h2>
   <p>${m.name}의 카드를 뽑으면 이 멤버와 함께 모험할 수 있어.</p>
  `);
  return;
 }

 selectedMember=m;

 showNotice(`
  <span class="eyebrow">${m.unit}</span>
  <h2>${m.name}</h2>
  <p>전용 월드 ${m.world}로 출발할까?</p>
  <button class="primary-btn full" id="enter-world">월드 입장하기 ↗</button>
 `);

 document.getElementById("enter-world").addEventListener("click",()=>{
  document.getElementById("notice-modal").hidden=true;
  go("battle");
 });
}

function renderCards(){
 const grid=document.getElementById("card-grid");
 grid.innerHTML="";

 MEMBERS.forEach(m=>{
  const c=cardOf(m.id);
  const el=document.createElement("article");

  el.className="collection-card";
  el.style.setProperty("--accent",m.accent);

  el.innerHTML=`
   <div class="mini-card">${c.count?m.name.slice(0,1):"?"}</div>
   <div>
    <h3>${m.name}</h3>
    <p>${c.count?c.rarity+" · 보유 "+c.count+"장":"미보유 카드"}</p>
    <div class="card-actions">
     <span class="rank-pill">RANK ${c.rank}</span>
     <button class="upgrade-btn" ${c.count<3?"disabled":""}>
      강화
     </button>
    </div>
   </div>
  `;

  el.querySelector("button").addEventListener("click",()=>upgrade(m));
  grid.appendChild(el);
 });
}

function upgrade(m){
 let c=cardOf(m.id);

 if(c.count<3)return;

 c.count-=3;
 c.rank++;

 save.cards[m.id]=c;

 persist();
 renderCards();

 showNotice(`
  <span class="eyebrow">CARD RANK UP</span>
  <h2>${m.name} 강화 성공!</h2>
  <p>카드 등급이 RANK ${c.rank}로 상승했어.</p>
 `);
}

function showNotice(html){
 document.getElementById("notice-content").innerHTML=html;
 document.getElementById("notice-modal").hidden=false;
}

function startBattle(){
 const m=selectedMember;
 const level=levelOf(m.id);

 battle={
  x:50,
  y:55,
  hp:100,
  maxHp:100,
  damage:12+level*2+cardOf(m.id).rank*5,
  enemies:[],
  lastSpawn:0,
  keys:{}
 };

 const field=document.getElementById("battle-field");
 field.className="battle-field "+m.theme;

 document.getElementById("battle-world-name").textContent=m.world;
 document.getElementById("world-tag").textContent=m.tag;
 document.getElementById("world-subtitle").textContent=m.subtitle;

 document.getElementById("player-name").textContent=m.name;
 document.getElementById("player-glyph").textContent=m.name.slice(0,1);
 document.getElementById("player-character").style.setProperty("--player-accent",m.accent);

 updateBattleHUD();

 document.getElementById("enemy-layer").innerHTML="";

 spawnEnemy();

 gameTimer=setInterval(tick,50);

 toast("전투 시작!");
}

function stopBattleLoop(){
 if(gameTimer){
  clearInterval(gameTimer);
  gameTimer=null;
 }

 if(battle)battle.keys={};
}

function spawnEnemy(){
 if(!battle||battle.enemies.length>=7)return;

 const m=selectedMember;
 const side=Math.floor(Math.random()*4);

 let x=side===0?8:side===1?92:Math.random()*80+10;
 let y=side===2?10:side===3?85:Math.random()*65+20;

 const e={
  x,
  y,
  hp:25+levelOf(m.id)*7,
  maxHp:25+levelOf(m.id)*7,
  el:document.createElement("div")
 };

 e.el.className="enemy";

 e.el.innerHTML=`
  <div>
   <div class="enemy-shape" style="--enemy-color:${m.enemyColor}">
    ${m.enemy}
   </div>
   <div class="enemy-hp"><i></i></div>
   <div class="enemy-name">${m.monster}</div>
  </div>
 `;

 document.getElementById("enemy-layer").appendChild(e.el);

 battle.enemies.push(e);

 positionEnemy(e);
}

function positionEnemy(e){
 e.el.style.left=e.x+"%";
 e.el.style.top=e.y+"%";

 const bar=e.el.querySelector(".enemy-hp i");
 bar.style.width=Math.max(0,e.hp/e.maxHp*100)+"%";
}

function tick(){
 if(!battle)return;

 const now=Date.now();
 const speed=.55;

 if(battle.keys.ArrowUp||battle.keys.w)battle.y-=speed;
 if(battle.keys.ArrowDown||battle.keys.s)battle.y+=speed;
 if(battle.keys.ArrowLeft||battle.keys.a)battle.x-=speed;
 if(battle.keys.ArrowRight||battle.keys.d)battle.x+=speed;

 battle.x=Math.max(5,Math.min(95,battle.x));
 battle.y=Math.max(17,Math.min(83,battle.y));

 const p=document.getElementById("player-character");

 p.style.left=battle.x+"%";
 p.style.top=battle.y+"%";

 battle.enemies.forEach(e=>{
  const dx=battle.x-e.x;
  const dy=battle.y-e.y;
  const dist=Math.hypot(dx,dy);

  if(dist>4){
   e.x+=dx/dist*.10;
   e.y+=dy/dist*.10;
   positionEnemy(e);
  }else if(now-(e.lastHit||0)>900){
   e.lastHit=now;
   battle.hp=Math.max(0,battle.hp-5);
   updateBattleHUD();

   if(battle.hp<=0){
    battle.hp=100;
    battle.x=50;
    battle.y=55;
    toast("다시 전투를 이어가!");
   }
  }
 });

 if(now-battle.lastSpawn>2200){
  battle.lastSpawn=now;
  spawnEnemy();
 }

 document.getElementById("enemy-count").textContent=
  "몬스터 "+battle.enemies.length+"마리";
}

function attack(){
 if(!battle)return;

 const now=Date.now();

 if(now-battle.lastAttack<350)return;
 battle.lastAttack=now;

 let hit=false;

 const nearby=battle.enemies
  .filter(e=>Math.hypot(e.x-battle.x,e.y-battle.y)<20)
  .sort((a,b)=>
   Math.hypot(a.x-battle.x,a.y-battle.y)-
   Math.hypot(b.x-battle.x,b.y-battle.y)
  )
  .slice(0,2);

 nearby.forEach(e=>{
  hit=true;
  e.hp-=battle.damage;

  if(e.hp<=0){
   e.el.remove();
   battle.enemies=battle.enemies.filter(x=>x!==e);
   gainExp(15);
   save.kills++;
   persist();
  }else{
   positionEnemy(e);
  }
 });

 toast(hit?"공격 성공!":"사거리 안에 몬스터가 없어.");
}

function gainExp(amount){
 const id=selectedMember.id;

 let exp=expOf(id)+amount;
 let level=levelOf(id);
 let need=level*50;

 while(exp>=need){
  exp-=need;
  level++;
  toast("레벨 업! Lv. "+level);
  need=level*50;
 }

 save.exp[id]=exp;
 save.levels[id]=level;

 persist();
 updateBattleHUD();
}

function updateBattleHUD(){
 if(!battle)return;

 const id=selectedMember.id;
 const lv=levelOf(id);
 const need=lv*50;

 document.getElementById("battle-level").textContent="Lv. "+lv;

 document.getElementById("battle-exp").textContent=
  expOf(id)+" / "+need+" EXP";

 document.getElementById("player-hp-bar").style.width=
  battle.hp+"%";

 document.getElementById("enemy-count").textContent=
  "몬스터 "+battle.enemies.length+"마리";
}

function toast(msg){
 const el=document.getElementById("battle-toast");

 el.textContent=msg;
 el.classList.add("show");

 clearTimeout(toastTimer);

 toastTimer=setTimeout(()=>{
  el.classList.remove("show");
 },1100);
}

document.addEventListener("keydown",e=>{
 if(!battle||currentScreen!=="battle")return;

 if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key)){
  e.preventDefault();
 }

 if(e.key===" "){
  attack();
 }else{
  battle.keys[e.key]=true;
 }
});

document.addEventListener("keyup",e=>{
 if(battle)battle.keys[e.key]=false;
});

document.querySelectorAll("[data-move]").forEach(btn=>{
 const key={
  up:"ArrowUp",
  down:"ArrowDown",
  left:"ArrowLeft",
  right:"ArrowRight"
 }[btn.dataset.move];

 btn.addEventListener("pointerdown",e=>{
  e.preventDefault();
  if(battle)battle.keys[key]=true;
 });

 ["pointerup","pointerleave","pointercancel"].forEach(ev=>{
  btn.addEventListener(ev,()=>{
   if(battle)battle.keys[key]=false;
  });
 });
});

document.getElementById("attack-btn").addEventListener("pointerdown",e=>{
 e.preventDefault();
 attack();
});

document.getElementById("leave-battle").addEventListener("click",()=>{
 go("members");
});

renderHome();
renderMembers();
renderCards();
updateHeader();
