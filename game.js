
const MEMBER_DATA = [
  {
    id: "a",
    name: "멤버 A",
    icon: "✧",
    world: "크리스마스 설원",
    monster: "눈꽃 정령",
    enemy: "❄️",
    map: "map-a",
    rarity: "SSR"
  },
  {
    id: "b",
    name: "멤버 B",
    icon: "✦",
    world: "별빛 도시",
    monster: "별빛 마스코트",
    enemy: "🌟",
    map: "map-b",
    rarity: "SR"
  },
  {
    id: "c",
    name: "멤버 C",
    icon: "❀",
    world: "신비한 숲",
    monster: "숲속 정령",
    enemy: "🍃",
    map: "map-c",
    rarity: "R"
  },
  {
    id: "d",
    name: "멤버 D",
    icon: "☾",
    world: "달빛 성역",
    monster: "달빛 그림자",
    enemy: "🌙",
    map: "map-d",
    rarity: "SR"
  }
];

const DEFAULT_SAVE = {
  gold: 500,
  tickets: 10,
  selected: "a",
  members: {
    a: { owned: true, cards: 0, rank: 1, level: 1, exp: 0 },
    b: { owned: false, cards: 0, rank: 1, level: 1, exp: 0 },
    c: { owned: false, cards: 0, rank: 1, level: 1, exp: 0 },
    d: { owned: false, cards: 0, rank: 1, level: 1, exp: 0 }
  }
};

function loadSave() {
  try {
    const saved = JSON.parse(localStorage.getItem("stellive_survivors_v2"));
    if (!saved) return structuredClone(DEFAULT_SAVE);

    const result = { ...DEFAULT_SAVE, ...saved, members: {} };

    MEMBER_DATA.forEach(member => {
      result.members[member.id] = {
        ...DEFAULT_SAVE.members[member.id],
        ...(saved.members?.[member.id] || {})
      };
    });

    return result;
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

let save = loadSave();

function persist() {
  localStorage.setItem("stellive_survivors_v2", JSON.stringify(save));
  updateWallet();
}

function memberInfo(id = save.selected) {
  return MEMBER_DATA.find(m => m.id === id);
}

function memberSave(id = save.selected) {
  return save.members[id];
}

function updateWallet() {
  document.getElementById("gold").textContent = save.gold;
  document.getElementById("tickets").textContent = save.tickets;
}

function showPage(id) {
  if (running && id !== "battle") stopBattle(false);

  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("active", page.id === id);
  });

  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.toggle("active", button.dataset.page === id);
  });

  if (id === "home") renderHome();
  if (id === "collection") renderCollection();
}

document.querySelectorAll(".nav-btn").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});

document.getElementById("goCollection").onclick =
  () => showPage("collection");

function createMemberCard(member) {
  const data = memberSave(member.id);
  const card = document.createElement("article");
  card.className = "member-card";

  const art = document.createElement("div");
  art.className = "member-art";
  art.textContent = member.icon;

  const name = document.createElement("h3");
  name.textContent = member.name;

  const details = document.createElement("p");
  details.textContent = data.owned
    ? `RANK ${data.rank} · LEVEL ${data.level}`
    : "아직 획득하지 않은 멤버";

  const cards = document.createElement("p");
  cards.textContent = `보유 카드 ${data.cards}장`;

  const button = document.createElement("button");
  button.textContent = data.owned ? "멤버 정보" : "미보유";

  button.disabled = !data.owned;
  button.onclick = () => {
    save.selected = member.id;
    persist();
    renderCollection();
  };

  card.append(art, name, details, cards, button);
  return card;
}

function renderHome() {
  const container = document.getElementById("homeMembers");
  container.innerHTML = "";

  const owned = MEMBER_DATA.filter(m => memberSave(m.id).owned);
  document.getElementById("ownedCount").textContent =
    `${owned.length} MEMBERS`;

  owned.forEach(member => container.append(createMemberCard(member)));
}

function renderCollection() {
  const container = document.getElementById("collectionGrid");
  container.innerHTML = "";

  MEMBER_DATA.forEach(member => {
    container.append(createMemberCard(member));
  });

  renderMemberDetail();
}

function renderMemberDetail() {
  const member = memberInfo();
  const data = memberSave();
  const detail = document.getElementById("memberDetail");

  detail.innerHTML = "";

  const heading = document.createElement("h2");
  heading.textContent = `${member.icon} ${member.name}`;

  const info = document.createElement("p");
  info.textContent =
    `${member.world} · ${member.monster} · LEVEL ${data.level} · RANK ${data.rank}`;

  const cardCount = document.createElement("p");
  cardCount.textContent = `보유 카드: ${data.cards}장`;

  detail.append(heading, info, cardCount);

  if (!data.owned) return;

  const rankButton = document.createElement("button");
  rankButton.className = "primary";
  rankButton.textContent = "카드 3장으로 등급 강화";
  rankButton.disabled = data.cards < 3;

  rankButton.onclick = () => {
    if (data.cards < 3) return;
    data.cards -= 3;
    data.rank++;
    persist();
    renderCollection();
  };

  const battleButton = document.createElement("button");
  battleButton.className = "secondary";
  battleButton.textContent = "이 멤버로 전투 시작";

  battleButton.onclick = () => {
    save.selected = member.id;
    persist();
    startBattle();
  };

  detail.append(rankButton, battleButton);
}

function drawCard() {
  const roll = Math.random();
  const rarity = roll < 0.08 ? "SSR" : roll < 0.35 ? "SR" : "R";

  const pool = MEMBER_DATA.filter(member => member.rarity === rarity);
  const member = pool[Math.floor(Math.random() * pool.length)];
  const data = memberSave(member.id);

  let message;

  if (!data.owned) {
    data.owned = true;
    message = "NEW MEMBER";
  } else {
    data.cards++;
    message = "DUPLICATE CARD";
  }

  return { member, rarity, message };
}

function performDraw(count) {
  if (save.tickets < count) {
    alert("티켓이 부족합니다.");
    return;
  }

  save.tickets -= count;
  const results = [];

  for (let i = 0; i < count; i++) {
    results.push(drawCard());
  }

  persist();

  const container = document.getElementById("drawResults");
  container.innerHTML = "";

  results.forEach(result => {
    const card = document.createElement("div");
    card.className = "draw-card";

    const name = document.createElement("strong");
    name.textContent = `${result.member.icon} ${result.member.name}`;

    const rarity = document.createElement("small");
    rarity.textContent = result.rarity;

    const message = document.createElement("small");
    message.textContent = result.message;

    card.append(name, rarity, message);
    container.append(card);
  });
}

document.getElementById("drawOne").onclick = () => performDraw(1);
document.getElementById("drawFive").onclick = () => performDraw(5);

let running = false;
let animation = 0;
let lastTime = 0;
let spawnTime = 0;
let attackTime = 0;
let elapsed = 0;
let kills = 0;
let monsters = [];
let shots = [];

let hero = {
  x: 50,
  y: 50,
  hp: 100,
  maxHp: 100,
  damage: 20,
  attackDelay: 0.8,
  exp: 0,
  level: 1,
  expNeed: 5
};

let target = { x: 50, y: 50 };
let moving = false;

const arena = document.getElementById("arena");
const heroElement = document.getElementById("hero");
const monsterLayer = document.getElementById("monsterLayer");

function startBattle() {
  const member = memberInfo();
  const data = memberSave();

  showPage("battle");

  document.getElementById("battleTitle").textContent = member.world;
  arena.className = `arena ${member.map}`;

  hero = {
    x: 50,
    y: 50,
    hp: 100,
    maxHp: 100,
    damage: 20 + (data.rank - 1) * 5,
    attackDelay: 0.8,
    exp: data.exp,
    level: data.level,
    expNeed: 5 + (data.level - 1) * 3
  };

  target = { x: 50, y: 50 };
  elapsed = 0;
  kills = 0;
  spawnTime = 0;
  attackTime = 0;
  monsters = [];
  shots = [];

  monsterLayer.innerHTML = "";
  heroElement.textContent = member.icon;

  running = true;
  lastTime = performance.now();
  cancelAnimationFrame(animation);
  updateBattleUI();

  animation = requestAnimationFrame(gameLoop);
}

function spawnMonster() {
  const member = memberInfo();
  const side = Math.floor(Math.random() * 4);

  let x = Math.random() * 100;
  let y = Math.random() * 100;

  if (side === 0) x = 3;
  if (side === 1) x = 97;
  if (side === 2) y = 3;
  if (side === 3) y = 97;

  const element = document.createElement("div");
  element.className = "monster";
  element.textContent = member.enemy;
  monsterLayer.append(element);

  monsters.push({
    x,
    y,
    hp: 35 + hero.level * 5,
    element
  });
}

function gameLoop(now) {
  if (!running) return;

  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  elapsed += dt;
  spawnTime += dt;
  attackTime += dt;

  if (spawnTime > 1.4 && monsters.length < 16) {
    spawnMonster();
    spawnTime = 0;
  }

  updateHero(dt);
  updateMonsters(dt);
  updateShots(dt);
  autoAttack();
  updateBattleUI();

  if (hero.hp <= 0) {
    stopBattle(true);
    return;
  }

  if (elapsed >= 120) {
    stopBattle(true);
    return;
  }

  animation = requestAnimationFrame(gameLoop);
}

function updateHero(dt) {
  if (!moving) return;

  const dx = target.x - hero.x;
  const dy = target.y - hero.y;
  const distance = Math.hypot(dx, dy);

  if (distance < 1) {
    moving = false;
    return;
  }

  const step = Math.min(distance, 38 * dt);
  hero.x += dx / distance * step;
  hero.y += dy / distance * step;
}

function updateMonsters(dt) {
  monsters.forEach(monster => {
    const dx = hero.x - monster.x;
    const dy = hero.y - monster.y;
    const distance = Math.hypot(dx, dy) || 1;

    if (distance > 4) {
      monster.x += dx / distance * 9 * dt;
      monster.y += dy / distance * 9 * dt;
    } else {
      hero.hp -= 13 * dt;
    }

    monster.element.style.left = monster.x + "%";
    monster.element.style.top = monster.y + "%";
  });

  heroElement.style.left = hero.x + "%";
  heroElement.style.top = hero.y + "%";
}

function autoAttack() {
  if (attackTime < hero.attackDelay || monsters.length === 0) return;

  attackTime = 0;

  const nearest = monsters.reduce((best, monster) => {
    const distance = Math.hypot(
      monster.x - hero.x,
      monster.y - hero.y
    );

    return !best || distance < best.distance
      ? { monster, distance }
      : best;
  }, null);

  shots.push({
    x: hero.x,
    y: hero.y,
    target: nearest.monster
  });
}

function updateShots(dt) {
  shots = shots.filter(shot => {
    if (!monsters.includes(shot.target)) return false;

    const dx = shot.target.x - shot.x;
    const dy = shot.target.y - shot.y;
    const distance = Math.hypot(dx, dy) || 1;

    shot.x += dx / distance * 65 * dt;
    shot.y += dy / distance * 65 * dt;

    if (distance < 3) {
      shot.target.hp -= hero.damage;

      if (shot.target.hp <= 0) {
        shot.target.element.remove();
        monsters = monsters.filter(m => m !== shot.target);
        kills++;
        gainExperience();
      }

      return false;
    }

    return true;
  });
}

function gainExperience() {
  hero.exp++;

  if (hero.exp >= hero.expNeed) {
    hero.exp -= hero.expNeed;
    hero.level++;
    hero.expNeed = 5 + (hero.level - 1) * 3;

    running = false;
    document.getElementById("levelModal").classList.add("show");
  }
}

document.querySelectorAll("[data-upgrade]").forEach(button => {
  button.onclick = () => {
    const type = button.dataset.upgrade;

    if (type === "damage") hero.damage += 8;
    if (type === "speed") {
      hero.attackDelay = Math.max(0.2, hero.attackDelay - 0.1);
    }
    if (type === "heal") {
      hero.hp = Math.min(hero.maxHp, hero.hp + 35);
    }

    document.getElementById("levelModal").classList.remove("show");

    if (hero.hp > 0) {
      running = true;
      lastTime = performance.now();
      animation = requestAnimationFrame(gameLoop);
    }
  };
});

function updateBattleUI() {
  document.getElementById("battleLevel").textContent = hero.level;
  document.getElementById("hpText").textContent =
    `${Math.max(0, Math.ceil(hero.hp))} / ${hero.maxHp}`;

  document.getElementById("hpBar").style.width =
    Math.max(0, hero.hp / hero.maxHp * 100) + "%";

  document.getElementById("expText").textContent =
    `${hero.exp} / ${hero.expNeed}`;

  document.getElementById("expBar").style.width =
    hero.exp / hero.expNeed * 100 + "%";

  document.getElementById("killCount").textContent = kills;
  document.getElementById("damageText").textContent = hero.damage;

  const seconds = Math.floor(elapsed);
  document.getElementById("battleTimer").textContent =
    `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function stopBattle(showResult) {
  if (!running && !showResult) return;

  running = false;
  cancelAnimationFrame(animation);

  document.getElementById("levelModal").classList.remove("show");

  const data = memberSave();
  data.level = hero.level;
  data.exp = hero.exp;

  if (showResult) {
    const reward = kills * 4 + 20;
    save.gold += reward;
    save.tickets += 1;
    document.getElementById("resultText").textContent =
      `처치 ${kills}마리 · 골드 ${reward}개 · 티켓 1장`;
    document.getElementById("resultModal").classList.add("show");
  }

  persist();
}

document.getElementById("leaveBattle").onclick = () => {
  stopBattle(false);
  showPage("home");
};

document.getElementById("resultClose").onclick = () => {
  document.getElementById("resultModal").classList.remove("show");
  showPage("home");
};

function moveToPointer(event) {
  if (!running) return;

  const rect = arena.getBoundingClientRect();

  target.x = Math.max(5, Math.min(95,
    (event.clientX - rect.left) / rect.width * 100));

  target.y = Math.max(8, Math.min(92,
    (event.clientY - rect.top) / rect.height * 100));

  moving = true;
}

arena.addEventListener("pointerdown", event => {
  arena.setPointerCapture(event.pointerId);
  moveToPointer(event);
});

arena.addEventListener("pointermove", event => {
  if (event.buttons || event.pointerType === "touch") {
    moveToPointer(event);
  }
});

renderHome();
updateWallet();
