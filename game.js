"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const ui = {
  app: document.getElementById("app"),
  start: document.getElementById("startScreen"),
  upgrade: document.getElementById("upgradeScreen"),
  pause: document.getElementById("pauseScreen"),
  gameOver: document.getElementById("gameOverScreen"),
  healthBar: document.getElementById("healthBar"),
  shieldBar: document.getElementById("shieldBar"),
  xpBar: document.getElementById("xpBar"),
  healthText: document.getElementById("healthText"),
  shieldText: document.getElementById("shieldText"),
  levelText: document.getElementById("levelText"),
  scoreText: document.getElementById("scoreText"),
  killText: document.getElementById("killText"),
  sectorLabel: document.getElementById("sectorLabel"),
  missionTitle: document.getElementById("missionTitle"),
  missionText: document.getElementById("missionText"),
  missionTimer: document.getElementById("missionTimer"),
  missionBar: document.getElementById("missionBar"),
  missionIcon: document.getElementById("missionIcon"),
  weaponName: document.getElementById("weaponName"),
  weaponLevel: document.getElementById("weaponLevel"),
  bossHud: document.getElementById("bossHud"),
  bossName: document.getElementById("bossName"),
  bossBar: document.getElementById("bossBar"),
  toast: document.getElementById("toast"),
  damageFlash: document.getElementById("damageFlash"),
  bestScore: document.getElementById("bestScore"),
  upgradeCards: document.getElementById("upgradeCards"),
  menuCredits: document.getElementById("menuCredits"),
  hangarCredits: document.getElementById("hangarCredits"),
  chapterCards: document.getElementById("chapterCards"),
  weaponShop: document.getElementById("weaponShop"),
  colorShop: document.getElementById("colorShop"),
  statShop: document.getElementById("statShop")
};

let W = 0;
let H = 0;
let dpr = 1;
const keys = {};
const mouse = { x: 0, y: 0, down: false };
let lastTime = 0;
let gameState = "menu";
let audioEnabled = true;
let audioContext = null;
let shake = 0;

const game = {
  time: 0,
  sector: 1,
  mode: "endless",
  chapter: 1,
  chapterKills: 0,
  chapterBossActivated: false,
  bossTimer: 65,
  runCredits: 0,
  runSettled: false,
  score: 0,
  kills: 0,
  xp: 0,
  nextLevel: 100,
  level: 1,
  spawnTimer: 0,
  missionIndex: 0,
  missionProgress: 0,
  missionTarget: 20,
  missionStarted: 0,
  enemyBullets: [],
  bullets: [],
  enemies: [],
  particles: [],
  arcs: [],
  pickups: [],
  stars: [],
  nebulae: [],
  aimTarget: null,
  boss: null,
  difficulty: 1
};

const weapons = [
  { id: "pulse", name: "PULSE CANNON", cost: 0, style: "pulse", rarity: "common", damage: 12, fireRate: 0.3, speed: 720, spread: 0, pierce: 0, description: "A dependable energy cannon. Each level adds one projectile to its volley." },
  { id: "scatter", name: "SHATTERGUN", cost: 600, style: "scatter", rarity: "uncommon", damage: 12, fireRate: 0.48, speed: 610, spread: 0.36, baseProjectiles: 5, pierce: 0, description: "Fires five thin pellets per shot; each level adds another pellet to its volley." },
  { id: "lance", name: "STAR LANCE", cost: 1100, style: "lance", rarity: "rare", damage: 36, fireRate: 0.72, speed: 1000, spread: 0, pierce: 2, description: "Heavy piercing shots punch through enemy lines. Each level adds one projectile." },
  { id: "nova", name: "NOVA ARRAY", cost: 1600, style: "nova", rarity: "epic", damage: 4, fireRate: 0.34, speed: 650, spread: 0.82, pierce: 1, description: "A fan of low-damage shards that pierce one additional target; each level adds a shard." },
  { id: "arc", name: "ARC DRIVER", cost: 2200, style: "arc", rarity: "legendary", damage: 18, fireRate: 0.3, speed: 680, spread: 0, pierce: 0, chain: 1, description: "Redirects to one nearby target for half damage. Each level adds one projectile to its volley." }
];

const projectileLooks = {
  pulse: { color: "#56e1df", glow: "#56e1df", radius: 3 },
  scatter: { color: "#ffb36b", glow: "#ff8f4c", radius: 1.6 },
  lance: { color: "#fff1b0", glow: "#f4df86", radius: 4 },
  nova: { color: "#d9b4ff", glow: "#a66bff", radius: 4 },
  arc: { color: "#a8e8ff", glow: "#56aaff", radius: 3.5 }
};

const skins = [
  { id: "cyan", name: "DEEP RANGE", cost: 0, hull: "#cfe8e8", glow: "#56e1df", description: "Standard-issue explorer livery." },
  { id: "solar", name: "SOLAR FLARE", cost: 200, hull: "#ffe0a6", glow: "#ff9d65", description: "A bright ember from a dying star." },
  { id: "nebula", name: "NEBULA GHOST", cost: 350, hull: "#e1c5ff", glow: "#bd83ff", description: "Violet light from the far reaches." },
  { id: "verdant", name: "VERDANT", cost: 500, hull: "#d1ffd8", glow: "#67ed9d", description: "A rare green signal in the dark." },
  { id: "singularity", name: "SINGULARITY", cost: 750, hull: "#ffc4e9", glow: "#ff68c7", description: "A forbidden black-star finish." }
];

const shipSkins = [
  { id: "kestrel", weaponId: "pulse", name: "KESTREL INTERCEPTOR", style: "interceptor", description: "A compact twin-engine scout with swept wings. The clean, dependable frame paired with the Pulse Cannon." },
  { id: "manta", weaponId: "scatter", name: "MANTA STRIKER", style: "manta", description: "Broad delta wings and a split nose built to carry the Shattergun's spreading pellet volleys." },
  { id: "longwing", weaponId: "lance", name: "LONGWING LANCER", style: "longwing", description: "An elongated spear-nosed craft with reinforced fins, made to punch through enemy lines." },
  { id: "bulwark", weaponId: "nova", name: "BULWARK NOVA-CARRIER", style: "gunship", description: "An armored shard carrier with multiple launch pods to match the Nova Array's wide fan." },
  { id: "arc-diver", weaponId: "arc", name: "ARC DIVER", style: "arc", description: "A legendary coil-wing frame that channels forked energy through twin arc pylons." }
];

const shipSilhouettes = {
  interceptor: {
    wing: [[12, -3], [6, -8], [1, -18], [-8, -22], [-4, -11], [-16, -17], [-22, -9], [-20, -4], [-9, -2]],
    body: [[30, 0], [20, -5], [9, -4], [2, -6], [-12, -5], [-20, -8], [-24, -5], [-18, -1], [-24, 0], [-18, 1], [-24, 5], [-20, 8], [-12, 5], [2, 6], [9, 4], [20, 5]],
    armor: [[13, -3], [7, -5], [-3, -4], [-14, -7], [-9, -3], [2, -2]],
    trace: [[5, -8], [-7, -12], [-16, -17]]
  },
  manta: {
    wing: [[13, -3], [9, -8], [13, -25], [6, -22], [0, -13], [-8, -15], [-19, -12], [-23, -5], [-18, -2], [-8, -2]],
    body: [[29, 0], [21, -4], [10, -4], [5, -6], [-11, -6], [-20, -3], [-25, -5], [-18, 0], [-25, 5], [-20, 3], [-11, 6], [5, 6], [10, 4], [21, 4]],
    armor: [[12, -3], [5, -6], [-6, -6], [-17, -10], [-12, -5], [0, -3]],
    trace: [[7, -8], [-5, -11], [-17, -12]],
    emitters: [[9, -10], [4, -12], [-1, -13], [-6, -12], [-11, -10]]
  },
  longwing: {
    wing: [[14, -2], [6, -5], [-5, -11], [-15, -30], [-20, -32], [-16, -11], [-22, -4], [-11, -1]],
    body: [[36, 0], [22, -3], [13, -3], [-19, -4], [-29, -7], [-31, -3], [-24, 0], [-31, 3], [-29, 7], [-19, 4], [13, 3], [22, 3]],
    armor: [[19, -2], [8, -4], [-10, -4], [-22, -6], [-17, -3], [-1, -2]],
    trace: [[8, -6], [-9, -10], [-17, -25]]
  },
  gunship: {
    wing: [[11, -4], [5, -11], [1, -18], [-7, -18], [-5, -10], [-17, -14], [-23, -8], [-20, -4], [-28, -2], [-12, -2]],
    body: [[27, 0], [18, -8], [8, -8], [-12, -9], [-21, -6], [-25, -3], [-22, 0], [-25, 3], [-21, 6], [-12, 9], [8, 8], [18, 8]],
    armor: [[17, -4], [8, -8], [-9, -8], [-19, -10], [-15, -5], [-1, -4]],
    trace: [[8, -11], [-7, -13], [-17, -11]]
  },
  arc: {
    wing: [[13, -4], [7, -10], [10, -20], [4, -17], [0, -29], [-7, -20], [-6, -12], [-18, -10], [-24, -4], [-11, -2]],
    body: [[34, 0], [21, -5], [10, -4], [0, -7], [-14, -6], [-24, -3], [-20, 0], [-24, 3], [-14, 6], [0, 7], [10, 4], [21, 5]],
    armor: [[19, -4], [9, -6], [-4, -6], [-18, -10], [-12, -5], [2, -3]],
    trace: [[9, -9], [-3, -12], [-15, -16]]
  }
};

const chapters = [
  { title: "THE SILENT BEACON", subtitle: "Investigate the last known pilot signal.", kills: 12, boss: "THE WAYFINDER", reward: 100 },
  { title: "SHATTERED ORBIT", subtitle: "Break through the debris field blockade.", kills: 16, boss: "THE WARDEN", reward: 150 },
  { title: "THE RED VEIL", subtitle: "Find the missing fleet beyond the rift.", kills: 20, boss: "THE HOLLOW", reward: 200 },
  { title: "HOMEBOUND", subtitle: "Silence the source and return to the stars.", kills: 24, boss: "THE LAST ECHO", reward: 300 }
];

const permanentUpgrades = [
  { id: "damage", name: "WEAPON OUTPUT", baseline: 100, maximum: 400, basePrice: 12, description: "Add +1% damage per purchase. Base damage stays unchanged; max bonus +300%." },
  { id: "health", name: "REINFORCED HULL", baseline: 100, maximum: 400, basePrice: 12, description: "Add +1% maximum hull per purchase. Base hull stays unchanged; max bonus +300%." },
  { id: "recovery", name: "REPAIR MATRIX", baseline: 0, maximum: 200, basePrice: 10, description: "Add +1% recovery per purchase. +100% restores 1.2 hull/s; max bonus +200%." },
  { id: "speed", name: "VECTOR THRUSTERS", baseline: 0, maximum: 100, basePrice: 18, description: "Add +1% movement speed per purchase. Max bonus +100%." }
];

function freshProfile() {
  return {
    credits: 0,
    economyVersion: 3,
    weaponOwnershipVersion: 1,
    ownedWeapons: ["pulse"],
    ownedSkins: ["cyan"],
    weaponFrameLinkVersion: 1,
    equippedWeapon: "pulse",
    equippedSkin: "cyan",
    unlockedChapter: 1,
    upgrades: { damage: 100, health: 100, recovery: 0, speed: 0 }
  };
}
let shouldPersistProfile = false;

function loadProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem("voidDriftProfile") || "null");
    if (!saved || typeof saved !== "object") {
      shouldPersistProfile = true;
      return freshProfile();
    }
    const defaults = freshProfile();
    const hasZeroCreditStart = saved.economyVersion >= 3;
    const hasWeaponOwnershipUpdate = saved.weaponOwnershipVersion >= 1;
    const hasWeaponFrameLinkUpdate = saved.weaponFrameLinkVersion >= 1;
    if (!hasZeroCreditStart) shouldPersistProfile = true;
    if (!hasWeaponOwnershipUpdate) shouldPersistProfile = true;
    if (!hasWeaponFrameLinkUpdate) shouldPersistProfile = true;
    const legacyShipIds = !hasWeaponFrameLinkUpdate && Array.isArray(saved.ownedShips)
      ? [...new Set([...saved.ownedShips, saved.equippedShip].filter(id => shipSkins.some(ship => ship.id === id)))]
      : [];
    const legacyShipWeaponIds = legacyShipIds.map(id => shipSkins.find(ship => ship.id === id).weaponId);
    const savedWeaponIds = Array.isArray(saved.ownedWeapons)
      ? saved.ownedWeapons.filter(id => weapons.some(weapon => weapon.id === id) && (hasWeaponOwnershipUpdate || id !== "scatter"))
      : defaults.ownedWeapons;
    const ownedWeapons = [...new Set(["pulse", ...savedWeaponIds, ...legacyShipWeaponIds])];
    const legacyEquippedWeapon = legacyShipIds.length
      ? shipSkins.find(ship => ship.id === saved.equippedShip)?.weaponId
      : null;
    const equippedWeapon = legacyEquippedWeapon && ownedWeapons.includes(legacyEquippedWeapon)
      ? legacyEquippedWeapon
      : ownedWeapons.includes(saved.equippedWeapon) ? saved.equippedWeapon : defaults.equippedWeapon;
    const savedUpgrades = saved.upgrades && typeof saved.upgrades === "object" ? saved.upgrades : {};
    const normalizedUpgrades = Object.fromEntries(permanentUpgrades.map(upgrade => {
      const value = Number.isFinite(savedUpgrades[upgrade.id]) ? Math.floor(savedUpgrades[upgrade.id]) : upgrade.baseline;
      return [upgrade.id, Math.max(upgrade.baseline, Math.min(upgrade.maximum, value))];
    }));
    return {
      ...defaults,
      credits: hasZeroCreditStart && Number.isFinite(saved.credits) ? Math.max(0, Math.floor(saved.credits)) : defaults.credits,
      economyVersion: 3,
      weaponOwnershipVersion: 1,
      weaponFrameLinkVersion: 1,
      ownedWeapons,
      ownedSkins: Array.isArray(saved.ownedSkins) ? [...new Set(["cyan", ...saved.ownedSkins.filter(id => skins.some(skin => skin.id === id))])] : defaults.ownedSkins,
      equippedWeapon,
      equippedSkin: skins.some(skin => skin.id === saved.equippedSkin) ? saved.equippedSkin : defaults.equippedSkin,
      unlockedChapter: Number.isFinite(saved.unlockedChapter) ? Math.max(1, Math.min(chapters.length, Math.floor(saved.unlockedChapter))) : defaults.unlockedChapter,
      upgrades: normalizedUpgrades
    };
  } catch (error) {
    console.warn("Could not load the saved pilot profile.", error);
    shouldPersistProfile = true;
    return freshProfile();
  }
}

let profile = loadProfile();
if (shouldPersistProfile) localStorage.setItem("voidDriftProfile", JSON.stringify(profile));

function saveProfile() {
  localStorage.setItem("voidDriftProfile", JSON.stringify(profile));
  updateWallet();
}

function updateWallet() {
  ui.menuCredits.textContent = profile.credits.toLocaleString();
  ui.hangarCredits.textContent = profile.credits.toLocaleString();
}

const player = {
  x: 0,
  y: 0,
  radius: 13,
  angle: 0,
  speed: 230,
  health: 100,
  maxHealth: 100,
  shield: 50,
  maxShield: 50,
  fireRateMultiplier: 1,
  damageMultiplier: 1,
  weaponTimers: {},
  weaponLevels: { pulse: 1 },
  bonusProjectiles: 0,
  companionAngles: {},
  critChance: 0.05,
  pierce: 0,
  dashCooldown: 0,
  dashMax: 2.2,
  invulnerable: 0,
  regen: 0,
  skinKey: "cyan",
  shipKey: "kestrel",
  forcefieldLevel: 0,
  forcefieldTimer: 0,
  shieldRegenTimer: 0
};

const missions = [
  { title: "STAY ALIVE", text: "Survive for 2 minutes", target: 120, icon: "◉", type: "time" },
  { title: "CLEAR THE VOID", text: "Eliminate 20 hostiles", target: 20, icon: "×", type: "kills" },
  { title: "ENERGY HARVEST", text: "Absorb energy from 8 hostiles", target: 8, icon: "◇", type: "cores" },
  { title: "CHAIN REACTION", text: "Score 25,000 points", target: 25000, icon: "↯", type: "score" }
];

const upgrades = [
  { name: "OVERCHARGED SYSTEMS", rarity: "common", glyph: "ϟ", desc: "+15% damage for all weapons.", apply: () => { player.damageMultiplier *= 1.15; } },
  { name: "REINFORCED HULL", rarity: "common", glyph: "⬡", desc: "+25 maximum hull and restore 25 hull.", apply: () => { player.maxHealth += 25; player.health = Math.min(player.maxHealth, player.health + 25); } },
  { name: "ION SHIELD", rarity: "common", glyph: "◉", desc: "+20 maximum shield and fully recharge.", apply: () => { player.maxShield += 20; player.shield = player.maxShield; } },
  { name: "RAPID CYCLER", rarity: "uncommon", glyph: "⌁", desc: "All weapons fire 18% faster.", apply: () => { player.fireRateMultiplier *= 0.82; } },
  { name: "TWIN ARRAY", rarity: "epic", glyph: "≋", desc: "Each active weapon fires one additional projectile per volley.", apply: () => { player.bonusProjectiles++; } },
  { name: "PHASE ROUND", rarity: "uncommon", glyph: "◎", desc: "All projectiles pierce 1 additional target.", apply: () => { player.pierce++; } },
  { name: "CRITICAL MATRIX", rarity: "uncommon", glyph: "◇", desc: "+12% critical hit chance.", apply: () => { player.critChance += 0.12; } },
  { name: "VECTOR DRIVE", rarity: "common", glyph: "›", desc: "+18% movement speed.", apply: () => { player.speed *= 1.18; } },
  { name: "DASH CORE", rarity: "uncommon", glyph: "»", desc: "Dash recharge 25% faster.", apply: () => { player.dashMax *= 0.75; } },
  { name: "AUTO REPAIR", rarity: "rare", glyph: "+", desc: "Restore 1.2 hull every second.", apply: () => { player.regen += 1.2; } }
];

const upgradeRarityWeights = { common: 40, uncommon: 25, rare: 17.5, epic: 12.5, legendary: 5 };

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = W + "px";
  canvas.style.height = H + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!game.stars.length) createBackground();
}

function createBackground() {
  game.stars = [];
  for (let i = 0; i < 180; i++) {
    game.stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      size: Math.random() * 1.4 + 0.2,
      alpha: Math.random() * 0.7 + 0.2,
      speed: Math.random() * 12 + 3
    });
  }
  game.nebulae = [
    { x: W * 0.68, y: H * 0.24, r: Math.max(W, H) * 0.24, color: "31, 98, 112" },
    { x: W * 0.22, y: H * 0.72, r: Math.max(W, H) * 0.18, color: "94, 55, 94" }
  ];
}

function resetGame(mode = "endless", chapter = 1) {
  const loadout = weapons.find(weapon => weapon.id === profile.equippedWeapon) || weapons[0];
  const upgrades = profile.upgrades;
  const maxHealth = 110 * upgrades.health / 100;
  Object.assign(game, {
    time: 0, sector: 1, mode, chapter, chapterKills: 0, chapterBossActivated: false,
    bossTimer: mode === "chapters" ? 0 : 65, runCredits: 0, runSettled: false,
    chapterCompletePending: false,
    score: 0, kills: 0, xp: 0, nextLevel: 100, level: 1,
    spawnTimer: 0, missionIndex: 0, missionProgress: 0,
    missionTarget: missions[0].target, missionStarted: 0,
    enemyBullets: [], bullets: [], enemies: [], particles: [], arcs: [], pickups: [],
    aimTarget: null, boss: null, difficulty: 1
  });
  Object.assign(player, {
    x: W / 2, y: H / 2, radius: 13, angle: 0, speed: 230 * (1 + upgrades.speed / 100),
    health: maxHealth, maxHealth, shield: 65, maxShield: 65,
    fireRateMultiplier: 1, damageMultiplier: upgrades.damage / 100,
    weaponTimers: Object.fromEntries(weapons.map(weapon => [weapon.id, 0])),
    weaponLevels: { [loadout.id]: 1 },
    bonusProjectiles: 0, companionAngles: {}, critChance: 0.06, pierce: 0, dashCooldown: 0,
    dashMax: 2.1, invulnerable: 0, regen: upgrades.recovery * 0.012,
    skinKey: profile.equippedSkin,
    shipKey: shipSkins.find(ship => ship.weaponId === loadout.id)?.id || shipSkins[0].id,
    forcefieldLevel: 0, forcefieldTimer: 0, shieldRegenTimer: 0
  });
  gameState = "playing";
  ui.app.className = "playing";
  ui.start.classList.remove("active");
  ui.pause.classList.remove("active");
  ui.gameOver.classList.remove("active");
  ui.upgrade.classList.remove("active");
  document.getElementById("chapterCompleteScreen").classList.remove("active");
  document.getElementById("chapterScreen").classList.remove("active");
  document.getElementById("hangarScreen").classList.remove("active");
  ui.bossHud.classList.add("hidden");
  if (mode === "chapters") {
    const data = chapters[chapter - 1];
    game.sector = chapter;
    ui.missionTitle.textContent = "CHAPTER " + String(chapter).padStart(2, "0");
    ui.missionText.textContent = data.subtitle;
    ui.missionIcon.textContent = "◆";
    ui.missionTimer.textContent = "0 / " + data.kills;
    ui.missionBar.style.width = "0%";
  }
  updateMissionUI();
  updateUI();
}

function startGame(mode = "endless", chapter = 1) {
  initAudio();
  resetGame(mode, chapter);
  showToast(mode === "chapters" ? "CHAPTER " + String(chapter).padStart(2, "0") + " // LINK ESTABLISHED" : "ENDLESS MODE // LINK ESTABLISHED");
}

function initAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioContext.state === "suspended") audioContext.resume();
}

function beep(frequency, duration, volume = 0.025, type = "sine") {
  if (!audioEnabled || !audioContext) return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

function spawnEnemy(type = "drone") {
  let x, y;
  const edge = Math.floor(Math.random() * 4);
  if (edge === 0) { x = -30; y = Math.random() * H; }
  if (edge === 1) { x = W + 30; y = Math.random() * H; }
  if (edge === 2) { x = Math.random() * W; y = -30; }
  if (edge === 3) { x = Math.random() * W; y = H + 30; }

  const data = {
    drone: { radius: 12, health: 42, speed: 72, damage: 10, score: 100, color: "#ff9d65" },
    hunter: { radius: 10, health: 58, speed: 112, damage: 14, score: 180, color: "#ff6f82" },
    tank: { radius: 18, health: 150, speed: 42, damage: 22, score: 350, color: "#f4df86" },
    shooter: { radius: 13, health: 75, speed: 58, damage: 12, score: 260, color: "#56e1df" }
  }[type];
  const endlessPressure = game.mode === "endless" ? Math.max(0, game.difficulty - 1) : 0;
  const sectorHealthScale = game.mode === "endless"
    ? 1 + (game.sector - 1) * 0.075
    : Math.min(1.9, 1 + (game.sector - 1) * 0.065);
  const healthScale = sectorHealthScale * Math.pow(1 + endlessPressure, 0.72);
  const sizeScale = game.mode === "endless"
    ? 1 + Math.min(0.9, endlessPressure * 0.12 + (game.sector - 1) * 0.025)
    : 1;
  const speedScale = game.mode === "endless"
    ? 1 + Math.min(0.55, endlessPressure * 0.035 + (game.sector - 1) * 0.018)
    : 1 + Math.min(0.25, (game.sector - 1) * 0.018);
  const damageScale = Math.min(1.3, 0.78 + endlessPressure * 0.06);
  game.enemies.push({
    x, y, type, radius: data.radius * sizeScale, health: data.health * healthScale, maxHealth: data.health * healthScale,
    speed: data.speed * speedScale, damage: Math.max(6, data.damage * damageScale),
    score: data.score, color: data.color, angle: 0, fireTimer: 1 + Math.random(),
    hitFlash: 0, phase: Math.random() * Math.PI * 2
  });
}

function spawnBoss() {
  if (game.boss) return;
  const chapterData = game.mode === "chapters" ? chapters[game.chapter - 1] : null;
  const scaledHealth = game.mode === "endless"
    ? Math.round((1550 + (game.sector - 1) * 190) * Math.pow(game.difficulty, 0.9))
    : 1450 + Math.min(game.sector, 8) * 175;
  const endlessPressure = game.mode === "endless" ? Math.max(0, game.difficulty - 1) : 0;
  const bossSize = game.mode === "endless"
    ? 1 + Math.min(0.9, endlessPressure * 0.1 + (game.sector - 1) * 0.025)
    : 1;
  game.boss = {
    x: W / 2, y: -100, radius: 46 * bossSize, health: scaledHealth,
    maxHealth: scaledHealth, speed: 42 * (1 + Math.min(0.4, endlessPressure * 0.03)), damage: 18,
    angle: 0, fireTimer: 1, patternTimer: 0, hitFlash: 0, entering: true
  };
  game.enemies.push(game.boss);
  ui.bossHud.classList.remove("hidden");
  ui.bossName.textContent = chapterData ? chapterData.boss : ["THE ECHO", "VOID MAW", "NULL ENGINE", "THE DEEP"][Math.min(game.sector - 1, 3)];
  if (game.mode === "chapters") {
    game.boss.health *= 0.82;
    game.boss.maxHealth = game.boss.health;
  }
  showToast("ANOMALY DETECTED");
  beep(55, 0.8, 0.06, "sawtooth");
}

function update(dt) {
  if (gameState !== "playing") return;
  game.time += dt;
  game.difficulty = game.mode === "endless"
    ? 1 + Math.max(0, game.time - 120) / 180
    : 1;
  game.spawnTimer -= dt;
  game.bossTimer -= dt;
  for (const weapon of weapons) {
    player.weaponTimers[weapon.id] = Math.max(0, player.weaponTimers[weapon.id] - dt);
  }
  player.dashCooldown -= dt;
  player.invulnerable -= dt;
  shake *= 0.88;

  if (player.shieldRegenTimer > 0) player.shieldRegenTimer -= dt;
  else player.shield = Math.min(player.maxShield, player.shield + 3.5 * dt);
  if (player.regen > 0) {
    player.health = Math.min(player.maxHealth, player.health + player.regen * dt);
  }

  let dx = 0, dy = 0;
  if (keys.KeyW || keys.ArrowUp) dy -= 1;
  if (keys.KeyS || keys.ArrowDown) dy += 1;
  if (keys.KeyA || keys.ArrowLeft) dx -= 1;
  if (keys.KeyD || keys.ArrowRight) dx += 1;
  if (dx || dy) {
    const length = Math.hypot(dx, dy);
    dx /= length; dy /= length;
    player.x += dx * player.speed * dt;
    player.y += dy * player.speed * dt;
  }
  player.x = Math.max(player.radius, Math.min(W - player.radius, player.x));
  player.y = Math.max(player.radius, Math.min(H - player.radius, player.y));
  game.aimTarget = null;
  let closestDistance = Infinity;
  for (const enemy of game.enemies) {
    const distance = (enemy.x - player.x) ** 2 + (enemy.y - player.y) ** 2;
    if (distance < closestDistance) {
      closestDistance = distance;
      game.aimTarget = enemy;
    }
  }
  if (game.aimTarget) {
    const targetAngle = Math.atan2(game.aimTarget.y - player.y, game.aimTarget.x - player.x);
    player.angle = rotateAngleToward(player.angle, targetAngle, dt * 7);
  } else {
    const targetAngle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    player.angle = rotateAngleToward(player.angle, targetAngle, dt * 7);
  }
  updateCompanionAim(dt);

  if (mouse.down || keys.Space) fire();

  if (game.spawnTimer <= 0 && game.enemies.length < 26 && !(game.mode === "chapters" && game.chapterBossActivated)) {
    const roll = Math.random();
    const endlessPressure = game.mode === "endless" ? Math.max(0, game.difficulty - 1) : 0;
    const tankThreshold = Math.max(0.62, 0.91 - endlessPressure * 0.055);
    const shooterThreshold = Math.max(0.42, 0.78 - endlessPressure * 0.045);
    const hunterThreshold = Math.max(0.2, 0.55 - endlessPressure * 0.035);
    const type = game.time > 40 && roll > tankThreshold ? "tank" :
      game.time > 30 && roll > shooterThreshold ? "shooter" :
      game.time > 15 && roll > hunterThreshold ? "hunter" : "drone";
    spawnEnemy(type);
    const intensity = 1 + (game.difficulty - 1) * 0.18;
    game.spawnTimer = Math.max(0.72, 1.2 - Math.min(game.time / 900, 0.28)) / intensity;
  }

  if (game.mode === "endless" && game.bossTimer <= 0 && !game.boss) {
    spawnBoss();
  }
  if (game.mode === "chapters" && game.chapterKills >= chapters[game.chapter - 1].kills && !game.chapterBossActivated) {
    game.chapterBossActivated = true;
    spawnBoss();
  }

  updateBullets(dt);
  updateEnemies(dt);
  updateForcefield(dt);
  updatePickups(dt);
  if (gameState === "playing" && game.xp >= game.nextLevel) levelUp();
  if (game.chapterCompletePending && game.pickups.length === 0 && gameState === "playing") completeChapter();
  updateParticles(dt);

  for (const star of game.stars) {
    star.y += star.speed * dt;
    if (star.y > H) { star.y = -2; star.x = Math.random() * W; }
  }

  checkMission();
  updateUI();
}

function rotateAngleToward(current, target, maxStep) {
  const difference = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  const next = current + Math.max(-maxStep, Math.min(maxStep, difference));
  return Math.atan2(Math.sin(next), Math.cos(next));
}

function getCompanionShips() {
  const companions = [];
  for (const weapon of weapons) {
    const level = player.weaponLevels[weapon.id] || 0;
    if (!level || weapon.id === profile.equippedWeapon) continue;
    const ship = shipSkins.find(item => item.weaponId === weapon.id) || shipSkins[0];
    const formationIndex = companions.length;
    const row = Math.floor(formationIndex / 2);
    const side = formationIndex % 2 === 0 ? -1 : 1;
    const swingPhase = game.time * 2.2 + formationIndex * 1.15;
    const rearOffset = 50 + row * 20 + Math.cos(swingPhase) * 6;
    const sideOffset = side * (28 + row * 5) + Math.sin(swingPhase) * 12;
    const x = player.x - Math.cos(player.angle) * rearOffset - Math.sin(player.angle) * sideOffset;
    const y = player.y - Math.sin(player.angle) * rearOffset + Math.cos(player.angle) * sideOffset;
    companions.push({
      weaponId: weapon.id,
      shipKey: ship.id,
      x,
      y,
      angle: player.companionAngles[weapon.id] ?? player.angle
    });
  }
  return companions;
}

function updateCompanionAim(dt) {
  for (const companion of getCompanionShips()) {
    const targetAngle = game.aimTarget
      ? Math.atan2(game.aimTarget.y - companion.y, game.aimTarget.x - companion.x)
      : player.angle;
    const currentAngle = player.companionAngles[companion.weaponId] ?? player.angle;
    player.companionAngles[companion.weaponId] = rotateAngleToward(currentAngle, targetAngle, dt * 7);
  }
}

function fire() {
  const companions = getCompanionShips();
  let fired = 0;
  let strongestLevel = 1;
  const muzzlePoints = [];
  for (const weapon of weapons) {
    const level = player.weaponLevels[weapon.id] || 0;
    if (!level || player.weaponTimers[weapon.id] > 0) continue;
    const firingShips = [];
    if (weapon.id === profile.equippedWeapon) {
      firingShips.push({ x: player.x, y: player.y, angle: player.angle, isMain: true });
    }
    companions.forEach(companion => {
      if (companion.weaponId === weapon.id) firingShips.push(companion);
    });
    if (!firingShips.length) continue;

    player.weaponTimers[weapon.id] = weapon.fireRate * player.fireRateMultiplier;
    strongestLevel = Math.max(strongestLevel, level);
    const look = projectileLooks[weapon.style] || projectileLooks.pulse;
    const skin = skins.find(item => item.id === player.skinKey) || skins[0];
    const projectileColor = weapon.style === "pulse" ? skin.glow : look.color;
    const projectileCount = (weapon.baseProjectiles || 1) + level - 1 + player.bonusProjectiles;
    const spread = weapon.spread || (projectileCount > 1 ? 0.07 : 0);
    for (const firingShip of firingShips) {
      for (let i = 0; i < projectileCount; i++) {
        const offset = projectileCount > 1
          ? (i - (projectileCount - 1) / 2) * spread / (projectileCount - 1)
          : 0;
        const angle = firingShip.angle + offset;
        const muzzleDistance = firingShip.isMain ? 18 : 10;
        game.bullets.push({
          x: firingShip.x + Math.cos(angle) * muzzleDistance,
          y: firingShip.y + Math.sin(angle) * muzzleDistance,
          vx: Math.cos(angle) * weapon.speed,
          vy: Math.sin(angle) * weapon.speed,
          originX: firingShip.x, originY: firingShip.y,
          radius: look.radius,
          damage: weapon.damage * player.damageMultiplier,
          pierce: (weapon.pierce || 0) + player.pierce,
          chain: weapon.chain || 0,
          hitTargets: [],
          speed: weapon.speed,
          life: 1.6,
          style: weapon.style, color: projectileColor, glow: look.glow,
          crit: Math.random() < player.critChance
        });
      }
      muzzlePoints.push({
        x: firingShip.x, y: firingShip.y, angle: firingShip.angle,
        distance: firingShip.isMain ? 16 : 9, color: projectileColor
      });
    }
    fired++;
  }
  if (!fired) return;
  beep(320 + strongestLevel * 8, 0.035, 0.018, "square");
  for (const muzzle of muzzlePoints) {
    for (let i = 0; i < 2; i++) {
      game.particles.push({
        x: muzzle.x + Math.cos(muzzle.angle) * muzzle.distance,
        y: muzzle.y + Math.sin(muzzle.angle) * muzzle.distance,
        vx: Math.cos(muzzle.angle) * (40 + Math.random() * 60) + (Math.random() - 0.5) * 50,
        vy: Math.sin(muzzle.angle) * (40 + Math.random() * 60) + (Math.random() - 0.5) * 50,
        life: 0.15, maxLife: 0.15, color: muzzle.color, size: 2
      });
    }
  }
}

function dash() {
  if (gameState !== "playing" || player.dashCooldown > 0) return;
  let dx = 0, dy = 0;
  if (keys.KeyW || keys.ArrowUp) dy -= 1;
  if (keys.KeyS || keys.ArrowDown) dy += 1;
  if (keys.KeyA || keys.ArrowLeft) dx -= 1;
  if (keys.KeyD || keys.ArrowRight) dx += 1;
  if (!dx && !dy) { dx = Math.cos(player.angle); dy = Math.sin(player.angle); }
  const length = Math.hypot(dx, dy);
  dx /= length; dy /= length;
  player.x += dx * 100;
  player.y += dy * 100;
  player.x = Math.max(player.radius, Math.min(W - player.radius, player.x));
  player.y = Math.max(player.radius, Math.min(H - player.radius, player.y));
  player.dashCooldown = player.dashMax;
  player.invulnerable = 0.35;
  shake = 5;
  beep(150, 0.12, 0.04, "triangle");
  for (let i = 0; i < 18; i++) {
    game.particles.push({
      x: player.x - dx * i * 2,
      y: player.y - dy * i * 2,
      vx: -dx * (20 + Math.random() * 80),
      vy: -dy * (20 + Math.random() * 80),
      life: 0.35, maxLife: 0.35, color: "#56e1df", size: 2 + Math.random() * 2
    });
  }
}

function updateBullets(dt) {
  for (let i = game.bullets.length - 1; i >= 0; i--) {
    const bullet = game.bullets[i];
    if (bullet.reflectTarget) {
      if (!game.enemies.includes(bullet.reflectTarget)) {
        game.bullets.splice(i, 1);
        continue;
      }
      const targetDx = bullet.reflectTarget.x - bullet.x;
      const targetDy = bullet.reflectTarget.y - bullet.y;
      const targetDistance = Math.hypot(targetDx, targetDy);
      if (targetDistance > 0) {
        bullet.vx = targetDx / targetDistance * bullet.speed;
        bullet.vy = targetDy / targetDistance * bullet.speed;
      }
    }
    bullet.x += bullet.vx * dt;
    bullet.y += bullet.vy * dt;
    bullet.life -= dt;
    if (bullet.life <= 0 || bullet.x < -20 || bullet.x > W + 20 || bullet.y < -20 || bullet.y > H + 20) {
      game.bullets.splice(i, 1);
      continue;
    }
    for (let j = game.enemies.length - 1; j >= 0; j--) {
      const enemy = game.enemies[j];
      if (bullet.hitTargets.includes(enemy)) continue;
      if (Math.hypot(bullet.x - enemy.x, bullet.y - enemy.y) < bullet.radius + enemy.radius) {
        bullet.hitTargets.push(enemy);
        const distance = Math.hypot(bullet.x - bullet.originX, bullet.y - bullet.originY);
        const falloff = bullet.style === "scatter" ? Math.max(0.15, 1 - distance / 520) : 1;
        const damage = bullet.damage * falloff * (bullet.crit ? 2 : 1);
        enemy.health -= damage;
        enemy.hitFlash = 0.08;
        spawnHit(bullet.x, bullet.y, bullet.crit ? "#f4df86" : enemy.color, bullet.crit ? 12 : 5);
        if (bullet.crit) { game.score += 50; showFloatingText(bullet.x, bullet.y, "CRIT"); }
        if (enemy.health <= 0) {
          const enemyIndex = game.enemies.indexOf(enemy);
          if (enemyIndex >= 0) killEnemy(enemyIndex, enemy);
        }
        const reflected = bullet.chain > 0 && reflectArcProjectile(bullet, enemy, damage);
        if (bullet.pierce > 0) bullet.pierce--;
        else if (!reflected) game.bullets.splice(i, 1);
        break;
      }
    }
  }

  for (let i = game.enemyBullets.length - 1; i >= 0; i--) {
    const bullet = game.enemyBullets[i];
    bullet.x += bullet.vx * dt;
    bullet.y += bullet.vy * dt;
    bullet.life -= dt;
    if (bullet.life <= 0 || bullet.x < -30 || bullet.x > W + 30 || bullet.y < -30 || bullet.y > H + 30) {
      game.enemyBullets.splice(i, 1);
      continue;
    }
    if (Math.hypot(bullet.x - player.x, bullet.y - player.y) < bullet.radius + player.radius) {
      damagePlayer(bullet.damage);
      game.enemyBullets.splice(i, 1);
    }
  }
}

function reflectArcProjectile(bullet, origin, damage) {
  let target = null;
  let targetDistance = 130;
  for (const enemy of game.enemies) {
    if (bullet.hitTargets.includes(enemy)) continue;
    const distance = Math.hypot(enemy.x - origin.x, enemy.y - origin.y);
    if (distance < targetDistance) {
      target = enemy;
      targetDistance = distance;
    }
  }
  if (!target) return false;

  bullet.chain = 0;
  bullet.damage = damage * 0.5;
  bullet.crit = false;
  bullet.reflectTarget = target;
  game.arcs.push({
    fromX: origin.x, fromY: origin.y, toX: target.x, toY: target.y,
    phase: Math.random() * Math.PI * 2, life: 0.14, maxLife: 0.14
  });
  return true;
}

function updateEnemies(dt) {
  for (let i = game.enemies.length - 1; i >= 0; i--) {
    const enemy = game.enemies[i];
    enemy.hitFlash -= dt;
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const dist = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    enemy.angle = angle;

    if (enemy === game.boss) {
      if (enemy.entering) {
        enemy.y += 90 * dt;
        if (enemy.y >= 120) enemy.entering = false;
      } else {
        enemy.x += Math.cos(game.time * 0.45) * enemy.speed * dt;
        enemy.y = 150 + Math.sin(game.time * 0.7) * 55;
        enemy.fireTimer -= dt;
        enemy.patternTimer -= dt;
        if (enemy.fireTimer <= 0) {
          bossFire(enemy);
          const endlessPressure = game.mode === "endless" ? Math.max(0, game.difficulty - 1) : 0;
          enemy.fireTimer = Math.max(0.7, 1.4 - (game.sector - 1) * 0.025 - endlessPressure * 0.06);
        }
      }
    } else if (enemy.type === "shooter") {
      if (dist > 260) { enemy.x += Math.cos(angle) * enemy.speed * dt; enemy.y += Math.sin(angle) * enemy.speed * dt; }
      else if (dist < 170) { enemy.x -= Math.cos(angle) * enemy.speed * dt; enemy.y -= Math.sin(angle) * enemy.speed * dt; }
      enemy.fireTimer -= dt;
      if (enemy.fireTimer <= 0) {
        enemyFire(enemy, angle);
        enemy.fireTimer = 2.2 + Math.random();
      }
    } else {
      const wobble = enemy.type === "hunter" ? Math.sin(game.time * 4 + enemy.phase) * 0.5 : 0;
      enemy.x += Math.cos(angle + wobble) * enemy.speed * dt;
      enemy.y += Math.sin(angle + wobble) * enemy.speed * dt;
    }

    if (dist < enemy.radius + player.radius && player.invulnerable <= 0) {
      damagePlayer(enemy.damage);
      if (enemy !== game.boss) {
        enemy.x -= Math.cos(angle) * 18;
        enemy.y -= Math.sin(angle) * 18;
      }
    }
  }
}

function forcefieldRadius(level = player.forcefieldLevel) {
  return Math.min(220, 78 + Math.max(0, level - 1) * 15);
}

function forcefieldDamage(level = player.forcefieldLevel) {
  return 12 + Math.max(0, level - 1) * 5;
}

function updateForcefield(dt) {
  if (player.forcefieldLevel <= 0) return;
  player.forcefieldTimer -= dt;
  if (player.forcefieldTimer > 0) return;
  player.forcefieldTimer = 0.5;
  const radius = forcefieldRadius();
  const damage = forcefieldDamage();
  for (let i = game.enemies.length - 1; i >= 0; i--) {
    const enemy = game.enemies[i];
    if (Math.hypot(enemy.x - player.x, enemy.y - player.y) > radius + enemy.radius) continue;
    enemy.health -= damage;
    enemy.hitFlash = 0.1;
    spawnHit(enemy.x, enemy.y, "#ffc66b", 3);
    if (enemy.health <= 0) killEnemy(i, enemy);
  }
}

function enemyFire(enemy, angle) {
  game.enemyBullets.push({
    x: enemy.x, y: enemy.y,
    vx: Math.cos(angle) * 210, vy: Math.sin(angle) * 210,
    radius: 5, damage: enemy.damage, life: 4
  });
  beep(180, 0.06, 0.012, "sawtooth");
}

function bossFire(boss) {
  const mode = Math.floor(game.time / 5) % 3;
  if (mode === 0) {
    for (let i = 0; i < 12; i++) {
      const angle = i / 12 * Math.PI * 2 + game.time;
      game.enemyBullets.push({ x: boss.x, y: boss.y, vx: Math.cos(angle) * 140, vy: Math.sin(angle) * 140, radius: 5, damage: 12, life: 5 });
    }
  } else if (mode === 1) {
    const base = Math.atan2(player.y - boss.y, player.x - boss.x);
    for (let i = -2; i <= 2; i++) {
      const angle = base + i * 0.18;
      game.enemyBullets.push({ x: boss.x, y: boss.y, vx: Math.cos(angle) * 220, vy: Math.sin(angle) * 220, radius: 5, damage: 14, life: 4 });
    }
  } else {
    for (let i = 0; i < 8; i++) {
      const angle = i / 8 * Math.PI * 2;
      game.enemyBullets.push({ x: boss.x, y: boss.y, vx: Math.cos(angle) * 180, vy: Math.sin(angle) * 180, radius: 7, damage: 16, life: 4 });
    }
  }
  beep(90, 0.15, 0.025, "sawtooth");
}

function damagePlayer(amount) {
  if (player.invulnerable > 0) return;
  player.invulnerable = 0.45;
  player.shieldRegenTimer = 5;
  let remaining = amount;
  if (player.shield > 0) {
    const absorbed = Math.min(player.shield, remaining);
    player.shield -= absorbed;
    remaining -= absorbed;
  }
  if (remaining > 0) player.health -= remaining;
  shake = 12;
  ui.damageFlash.classList.add("hit");
  setTimeout(() => ui.damageFlash.classList.remove("hit"), 100);
  beep(55, 0.16, 0.04, "sawtooth");
  if (player.health <= 0) endGame();
}

function killEnemy(index, enemy) {
  const isBoss = enemy === game.boss;
  game.enemies.splice(index, 1);
  game.kills++;
  game.score += isBoss ? 5000 : enemy.score;
  game.xp += isBoss ? 100 : 18 + enemy.radius;
  game.runCredits += isBoss ? 25 : 2;
  if (game.mode === "chapters" && !isBoss) game.chapterKills++;

  if (isBoss) {
    game.boss = null;
    ui.bossHud.classList.add("hidden");
    if (game.mode === "chapters") {
      game.chapterCompletePending = true;
      player.invulnerable = Math.max(player.invulnerable, 3);
    } else {
      game.sector++;
      game.bossTimer = Math.max(43, 70 - game.sector * 2);
      player.shield = Math.min(player.maxShield, player.shield + 25);
      showToast("SECTOR " + String(game.sector).padStart(2, "0") + " // UNLOCKED");
    }
    for (let i = 0; i < 12; i++) spawnPickup(enemy.x, enemy.y, "core");
  } else {
    spawnPickup(enemy.x, enemy.y, "core");
  }

  for (let i = 0; i < 16; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 30 + Math.random() * 130;
    game.particles.push({
      x: enemy.x, y: enemy.y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: 0.4 + Math.random() * 0.5, maxLife: 0.9,
      color: enemy.color, size: 1 + Math.random() * 3
    });
  }
  shake = isBoss ? 20 : 4;
  beep(isBoss ? 45 : 110, isBoss ? 0.5 : 0.08, 0.025, "triangle");

  if (gameState === "playing" && game.xp >= game.nextLevel) levelUp();
}

function spawnPickup(x, y, type) {
  game.pickups.push({ x, y, type, radius: 7, phase: Math.random() * Math.PI * 2 });
}

function updatePickups(dt) {
  for (let i = game.pickups.length - 1; i >= 0; i--) {
    const pickup = game.pickups[i];
    pickup.phase += dt * 8;
    const dx = player.x - pickup.x;
    const dy = player.y - pickup.y;
    const distance = Math.hypot(dx, dy);
    const speed = Math.min(780, 130 + distance * 1.1);
    const catchDistance = player.radius + pickup.radius + speed * dt;
    if (distance <= catchDistance) {
      game.pickups.splice(i, 1);
      game.xp += 20;
      game.score += 250;
      game.missionProgress++;
      spawnHit(player.x, player.y, "#f4df86", 10);
      spawnHit(player.x, player.y, "#fff5c7", 4);
      showFloatingText(player.x, player.y - 16, "+20 XP");
      beep(640, 0.08, 0.02, "sine");
      if (gameState === "playing" && game.xp >= game.nextLevel) levelUp();
      continue;
    }
    if (distance > 0) {
      const step = speed * dt / distance;
      pickup.x += dx * step;
      pickup.y += dy * step;
    }
  }
}

function completeChapter() {
  game.chapterCompletePending = false;
  const chapter = chapters[game.chapter - 1];
  const reward = chapter.reward + game.runCredits;
  profile.credits += reward;
  profile.unlockedChapter = Math.max(profile.unlockedChapter, Math.min(chapters.length, game.chapter + 1));
  saveProfile();
  game.runCredits = 0;
  gameState = "chapter-complete";
  ui.app.className = "";
  document.getElementById("chapterCompleteScreen").classList.add("active");
  document.getElementById("chapterCompleteTitle").textContent = chapter.title + " // COMPLETE";
  document.getElementById("chapterCompleteText").textContent = "The signal is clear. A new route has opened beyond the rift.";
  document.getElementById("chapterReward").textContent = "+" + reward;
  const continueButton = document.getElementById("continueChapter").querySelector("span");
  continueButton.textContent = game.chapter < chapters.length ? "CONTINUE CAMPAIGN" : "CAMPAIGN COMPLETE";
}

function levelUp() {
  game.level++;
  game.xp -= game.nextLevel;
  game.nextLevel = Math.floor(game.nextLevel * 1.35);
  openUpgradeScreen();
}

function getUpgradePool() {
  const candidates = [...upgrades];
  for (const weapon of weapons) {
    const level = player.weaponLevels[weapon.id] || 0;
    candidates.push({
      name: level === 0 ? weapon.name : `${weapon.name} // LEVEL ${level + 1}`,
      rarity: weapon.rarity,
      glyph: weapon.style === "arc" ? "ϟ" : weapon.style === "lance" ? "➤" : weapon.style === "nova" ? "✦" : weapon.style === "scatter" ? "⁙" : "◈",
      desc: level === 0
        ? `Add ${weapon.name} to the loadout with its own miniature escort ship.`
        : `Upgrade to level ${level + 1}; adds one projectile to ${weapon.name}'s volley.`,
      apply: () => { player.weaponLevels[weapon.id] = level + 1; }
    });
  }

  const nextForcefieldLevel = player.forcefieldLevel + 1;
  const nextRadius = forcefieldRadius(nextForcefieldLevel);
  const nextDamage = forcefieldDamage(nextForcefieldLevel);
  candidates.push({
    name: player.forcefieldLevel === 0 ? "AUREOLE FORCEFIELD" : `FORCEFIELD // LEVEL ${nextForcefieldLevel}`,
    rarity: "legendary",
    glyph: "◉",
    desc: player.forcefieldLevel === 0
      ? `Unlock a ${nextRadius}px field that deals ${nextDamage} damage every 0.5 seconds.`
      : `Upgrade the field to ${nextRadius}px radius and ${nextDamage} damage every 0.5 seconds.`,
    apply: () => { player.forcefieldLevel = nextForcefieldLevel; }
  });
  return candidates;
}

function chooseUpgradeRarity(pool) {
  const availableRarities = Object.entries(upgradeRarityWeights)
    .filter(([rarity]) => pool.some(upgrade => upgrade.rarity === rarity));
  if (!availableRarities.length) return null;
  const totalWeight = availableRarities.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = Math.random() * totalWeight;
  for (const [rarity, weight] of availableRarities) {
    roll -= weight;
    if (roll < 0) return rarity;
  }
  return availableRarities[availableRarities.length - 1][0];
}

function chooseUpgradeCards(pool, count, guaranteeHighRarity = false) {
  const remaining = [...pool];
  const choices = [];
  let guaranteedChoice = null;
  if (guaranteeHighRarity) {
    const highRarityPool = remaining.filter(upgrade => upgrade.rarity === "epic" || upgrade.rarity === "legendary");
    const highRarity = chooseUpgradeRarity(highRarityPool);
    if (highRarity) {
      const matching = highRarityPool.filter(upgrade => upgrade.rarity === highRarity);
      guaranteedChoice = matching[Math.floor(Math.random() * matching.length)];
      remaining.splice(remaining.indexOf(guaranteedChoice), 1);
    }
  }
  const targetCount = count - (guaranteedChoice ? 1 : 0);
  while (choices.length < targetCount && remaining.length) {
    const rarity = chooseUpgradeRarity(remaining);
    if (!rarity) break;
    const matching = remaining.filter(upgrade => upgrade.rarity === rarity);
    const choice = matching[Math.floor(Math.random() * matching.length)];
    choices.push(choice);
    remaining.splice(remaining.indexOf(choice), 1);
  }
  if (guaranteedChoice) {
    const insertAt = Math.floor(Math.random() * (choices.length + 1));
    choices.splice(insertAt, 0, guaranteedChoice);
  }
  return choices;
}

function openUpgradeScreen() {
  gameState = "upgrade";
  ui.app.className = "paused";
  ui.upgrade.classList.add("active");
  ui.upgradeCards.innerHTML = "";
  const milestone = game.level % 5 === 0;
  ui.upgrade.querySelector("h2").textContent = milestone ? "MILESTONE UPGRADE" : "Choose an upgrade";
  ui.upgrade.querySelector(".upgrade-panel > p").textContent = milestone
    ? "Epic or Legendary upgrade guaranteed at every fifth level."
    : "Choose one of three random upgrades. Higher-rarity upgrades appear less often.";
  const choices = chooseUpgradeCards(getUpgradePool(), 3, milestone);
  choices.forEach((upgrade, index) => {
    const card = document.createElement("button");
    card.className = "upgrade-card rarity-" + upgrade.rarity;
    card.innerHTML = `
      <span class="upgrade-index">${String(index + 1).padStart(2, "0")} // AUGMENT</span>
      <span class="upgrade-rarity">${upgrade.rarity.toUpperCase()}</span>
      <div class="upgrade-glyph">${upgrade.glyph}</div>
      <h3>${upgrade.name}</h3>
      <p>${upgrade.desc}</p>
    `;
    card.addEventListener("click", () => {
      upgrade.apply();
      ui.upgrade.classList.remove("active");
      ui.app.className = "playing";
      gameState = "playing";
      updateUI();
      showToast(upgrade.name + " // INSTALLED");
      beep(440, 0.15, 0.03, "triangle");
    });
    ui.upgradeCards.appendChild(card);
  });
}

function spawnHit(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 30 + Math.random() * 100;
    game.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: 0.18 + Math.random() * 0.25, maxLife: 0.43, color, size: 1 + Math.random() * 2
    });
  }
}

function updateParticles(dt) {
  for (let i = game.particles.length - 1; i >= 0; i--) {
    const particle = game.particles[i];
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= 0.97;
    particle.vy *= 0.97;
    if (particle.life <= 0) game.particles.splice(i, 1);
  }
  for (let i = game.arcs.length - 1; i >= 0; i--) {
    game.arcs[i].life -= dt;
    if (game.arcs[i].life <= 0) game.arcs.splice(i, 1);
  }
}

function showFloatingText(x, y, text) {
  game.particles.push({ x, y, vx: 0, vy: -30, life: 0.7, maxLife: 0.7, color: "#f4df86", size: 10, text });
}

function checkMission() {
  if (game.mode === "chapters") {
    updateMissionUI();
    return;
  }
  const mission = missions[game.missionIndex];
  if (mission.type === "time") game.missionProgress = game.time - game.missionStarted;
  if (mission.type === "kills") game.missionProgress = game.kills;
  if (mission.type === "score") game.missionProgress = game.score;

  if (game.missionProgress >= mission.target) {
    game.score += 3000;
    showToast("DIRECTIVE COMPLETE // +3000");
    game.missionIndex = (game.missionIndex + 1) % missions.length;
    game.missionProgress = 0;
    game.missionStarted = game.time;
    if (missions[game.missionIndex].type === "kills") game.missionProgress = game.kills;
    if (missions[game.missionIndex].type === "score") game.missionProgress = game.score;
  }
  updateMissionUI();
}

function updateMissionUI() {
  if (game.mode === "chapters") {
    const chapter = chapters[game.chapter - 1];
    ui.missionTitle.textContent = "CHAPTER " + String(game.chapter).padStart(2, "0");
    ui.missionText.textContent = game.chapterBossActivated ? "Defeat " + chapter.boss : chapter.subtitle;
    ui.missionIcon.textContent = game.chapterBossActivated ? "◆" : "◇";
    ui.missionTimer.textContent = game.chapterBossActivated ? "BOSS" : Math.min(game.chapterKills, chapter.kills) + " / " + chapter.kills;
    ui.missionBar.style.width = game.chapterBossActivated ? "100%" : Math.min(100, game.chapterKills / chapter.kills * 100) + "%";
    return;
  }
  const mission = missions[game.missionIndex];
  ui.missionTitle.textContent = mission.title;
  ui.missionText.textContent = mission.text;
  ui.missionIcon.textContent = mission.icon;
  const progress = Math.min(100, game.missionProgress / mission.target * 100);
  ui.missionBar.style.width = progress + "%";
  if (mission.type === "time") {
    const remaining = Math.max(0, mission.target - game.missionProgress);
    ui.missionTimer.textContent = formatTime(remaining);
  } else {
    ui.missionTimer.textContent = Math.min(game.missionProgress, mission.target) + " / " + mission.target;
  }
}

function updateUI() {
  ui.healthBar.style.width = Math.max(0, player.health / player.maxHealth * 100) + "%";
  ui.shieldBar.style.width = Math.max(0, player.shield / player.maxShield * 100) + "%";
  ui.xpBar.style.width = Math.min(100, game.xp / game.nextLevel * 100) + "%";
  ui.healthText.textContent = Math.ceil(Math.max(0, player.health));
  ui.shieldText.textContent = Math.ceil(Math.max(0, player.shield));
  ui.levelText.textContent = "LV." + game.level;
  ui.scoreText.textContent = String(Math.floor(game.score)).padStart(6, "0");
  ui.killText.textContent = game.kills;
  ui.sectorLabel.textContent = "SECTOR " + String(game.sector).padStart(2, "0");
  const activeWeapons = weapons.filter(weapon => player.weaponLevels[weapon.id] > 0);
  ui.weaponName.textContent = activeWeapons.length === 1
    ? activeWeapons[0].name
    : `${activeWeapons.length} WEAPON SYSTEMS`;
  ui.weaponLevel.textContent = activeWeapons
    .map(weapon => `${weapon.name.split(" ")[0]} LV.${player.weaponLevels[weapon.id]}`)
    .join(" · ");
  if (game.mode === "chapters") ui.sectorLabel.textContent = "CHAPTER " + String(game.chapter).padStart(2, "0");
  if (game.boss) ui.bossBar.style.width = Math.max(0, game.boss.health / game.boss.maxHealth * 100) + "%";
}

function formatTime(seconds) {
  const value = Math.ceil(seconds);
  return String(Math.floor(value / 60)).padStart(2, "0") + ":" + String(value % 60).padStart(2, "0");
}

function showToast(text) {
  ui.toast.textContent = text;
  ui.toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => ui.toast.classList.remove("show"), 2200);
}

function settleRun() {
  if (game.runSettled) return 0;
  const score = Number.isFinite(game.score) ? Math.max(0, game.score) : 0;
  const payout = game.runCredits + Math.floor(score / 100);
  game.runSettled = true;
  profile.credits += payout;
  game.runCredits = 0;
  saveProfile();
  const storedBest = Number(localStorage.getItem("voidDriftBest") || 0);
  const best = Math.max(Number.isFinite(storedBest) ? storedBest : 0, Math.floor(score));
  localStorage.setItem("voidDriftBest", best);
  ui.bestScore.textContent = String(best).padStart(6, "0");
  return payout;
}

function endGame() {
  if (gameState === "gameover") return;
  const payout = settleRun();
  gameState = "gameover";
  ui.app.className = "";
  ui.gameOver.classList.add("active");
  document.getElementById("finalScore").textContent = String(Math.floor(game.score)).padStart(6, "0");
  document.getElementById("finalTime").textContent = formatTime(game.time);
  document.getElementById("finalKills").textContent = game.kills;
  document.getElementById("finalSector").textContent = String(game.sector).padStart(2, "0");
  document.getElementById("runReward").textContent = "+" + payout;
  beep(45, 0.6, 0.05, "sawtooth");
}

function returnHomeFromPause() {
  if (gameState !== "paused") return;
  const payout = settleRun();
  showMenuScreen();
  if (payout > 0) showToast("+" + payout + " CREDITS BANKED");
}

function togglePause() {
  if (gameState === "playing") {
    gameState = "paused";
    ui.pause.classList.add("active");
    ui.app.className = "";
  } else if (gameState === "paused") {
    gameState = "playing";
    ui.pause.classList.remove("active");
    ui.app.className = "playing";
  }
}

function showMenuScreen(screenId = "startScreen") {
  game.enemyBullets = [];
  game.bullets = [];
  game.enemies = [];
  game.particles = [];
  game.arcs = [];
  game.pickups = [];
  game.boss = null;
  game.aimTarget = null;
  ui.bossHud.classList.add("hidden");
  gameState = "menu";
  ui.app.className = "";
  mouse.down = false;
  for (const key of Object.keys(keys)) keys[key] = false;
  for (const id of ["startScreen", "chapterScreen", "hangarScreen", "gameOverScreen", "chapterCompleteScreen", "pauseScreen", "upgradeScreen"]) {
    document.getElementById(id).classList.toggle("active", id === screenId);
  }
  updateWallet();
}

function openChapterSelect() {
  ui.chapterCards.innerHTML = "";
  chapters.forEach((chapter, index) => {
    const number = index + 1;
    const unlocked = number <= profile.unlockedChapter;
    const card = document.createElement("button");
    card.className = "chapter-card";
    card.disabled = !unlocked;
    card.innerHTML = `
      <span>CHAPTER ${String(number).padStart(2, "0")} ${unlocked ? "// AVAILABLE" : "// LOCKED"}</span>
      <strong>${chapter.title}</strong>
      <p>${chapter.subtitle}</p>
      <em>${unlocked ? "TARGET: " + chapter.kills + " HOSTILES · BOSS: " + chapter.boss : "COMPLETE THE PREVIOUS CHAPTER TO UNLOCK"}</em>
    `;
    if (unlocked) card.addEventListener("click", () => startGame("chapters", number));
    ui.chapterCards.appendChild(card);
  });
  showMenuScreen("chapterScreen");
}

function renderShop() {
  const equippedWeapon = profile.equippedWeapon;
  ui.weaponShop.innerHTML = "";
  weapons.forEach(weapon => {
    const linkedShip = shipSkins.find(ship => ship.weaponId === weapon.id) || shipSkins[0];
    const owned = profile.ownedWeapons.includes(weapon.id);
    const equipped = equippedWeapon === weapon.id;
    const card = document.createElement("article");
    card.className = "shop-card";
    card.innerHTML = `
      <span class="item-label">WEAPON SYSTEM // ${weapon.style.toUpperCase()}</span>
      <h3>${weapon.name}</h3>
      <p>${weapon.description}</p>
      <p class="linked-frame">LINKED FRAME // ${linkedShip.name}</p>
      <p class="frame-description">${linkedShip.description}</p>
      <button class="shop-action" ${equipped ? "disabled" : ""}>${equipped ? "EQUIPPED" : owned ? "EQUIP" : "BUY · " + weapon.cost + " CR"}</button>
    `;
    card.querySelector("button").addEventListener("click", () => purchaseItem("weapon", weapon.id));
    ui.weaponShop.appendChild(card);
  });

  ui.colorShop.innerHTML = "";
  skins.forEach(skin => {
    const owned = profile.ownedSkins.includes(skin.id);
    const equipped = profile.equippedSkin === skin.id;
    const card = document.createElement("article");
    card.className = "shop-card";
    card.innerHTML = `
      <span class="item-label"><i class="shop-swatch" style="color:${skin.glow};background:${skin.glow}"></i> PILOT COLOUR</span>
      <h3>${skin.name}</h3>
      <p>${skin.description}</p>
      <button class="shop-action" ${equipped ? "disabled" : ""}>${equipped ? "EQUIPPED" : owned ? "EQUIP" : "BUY · " + skin.cost + " CR"}</button>
    `;
    card.querySelector("button").addEventListener("click", () => purchaseItem("skin", skin.id));
    ui.colorShop.appendChild(card);
  });

  ui.statShop.innerHTML = "";
  permanentUpgrades.forEach(upgrade => {
    const current = profile.upgrades[upgrade.id];
    const price = upgradePrice(upgrade);
    const maxed = current >= upgrade.maximum;
    const card = document.createElement("article");
    card.className = "shop-card stat-upgrade-card";
    card.innerHTML = `
      <span class="item-label">PERMANENT AUGMENT</span>
      <h3>${upgrade.name}</h3>
      <p>${upgrade.description}</p>
      <div class="stat-meter"><div style="width:${(current - upgrade.baseline) / (upgrade.maximum - upgrade.baseline) * 100}%"></div></div>
      <p class="stat-value">+${current - upgrade.baseline}% / +${upgrade.maximum - upgrade.baseline}%</p>
      <button class="shop-action" ${maxed ? "disabled" : ""}>${maxed ? "MAXED OUT" : "UPGRADE · " + price + " CR"}</button>
    `;
    card.querySelector("button").addEventListener("click", () => purchasePermanentUpgrade(upgrade.id));
    ui.statShop.appendChild(card);
  });
  updateWallet();
}

function upgradePrice(upgrade) {
  const purchased = profile.upgrades[upgrade.id] - upgrade.baseline;
  return Math.ceil(upgrade.basePrice * (1 + purchased / 35));
}

function purchasePermanentUpgrade(id) {
  const upgrade = permanentUpgrades.find(item => item.id === id);
  if (!upgrade) return;
  const current = profile.upgrades[id];
  if (current >= upgrade.maximum) {
    showToast("UPGRADE ALREADY MAXED");
    return;
  }
  const price = upgradePrice(upgrade);
  if (profile.credits < price) {
    showToast("NOT ENOUGH CREDITS");
    return;
  }
  profile.credits -= price;
  profile.upgrades[id]++;
  saveProfile();
  renderShop();
  showToast(upgrade.name + " // UPGRADED");
  beep(440, 0.15, 0.03, "triangle");
}

function purchaseItem(type, id) {
  const isWeapon = type === "weapon";
  const items = isWeapon ? weapons : skins;
  const item = items.find(entry => entry.id === id);
  const ownedItems = isWeapon ? profile.ownedWeapons : profile.ownedSkins;
  const equippedKey = isWeapon ? "equippedWeapon" : "equippedSkin";
  if (!item) return;
  if (ownedItems.includes(id)) {
    profile[equippedKey] = id;
    saveProfile();
    renderShop();
    showToast(item.name + " // EQUIPPED");
    return;
  }
  if (profile.credits < item.cost) {
    showToast("NOT ENOUGH CREDITS");
    return;
  }
  profile.credits -= item.cost;
  ownedItems.push(id);
  profile[equippedKey] = id;
  saveProfile();
  renderShop();
  showToast(item.name + " // UNLOCKED");
  beep(440, 0.15, 0.03, "triangle");
}

function openHangar() {
  renderShop();
  showMenuScreen("hangarScreen");
}

function setHangarTab(tab) {
  const activeTab = ["weapons", "colors", "upgrades"].includes(tab) ? tab : "weapons";
  ui.weaponShop.classList.toggle("hidden", activeTab !== "weapons");
  ui.colorShop.classList.toggle("hidden", activeTab !== "colors");
  ui.statShop.classList.toggle("hidden", activeTab !== "upgrades");
  document.querySelectorAll(".hangar-tab").forEach(button => button.classList.toggle("active", button.dataset.tab === activeTab));
}

function draw() {
  ctx.save();
  if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  ctx.fillStyle = "#080b12";
  ctx.fillRect(-30, -30, W + 60, H + 60);

  for (const nebula of game.nebulae) {
    const gradient = ctx.createRadialGradient(nebula.x, nebula.y, 0, nebula.x, nebula.y, nebula.r);
    gradient.addColorStop(0, `rgba(${nebula.color},.09)`);
    gradient.addColorStop(1, `rgba(${nebula.color},0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);
  }

  for (const star of game.stars) {
    ctx.globalAlpha = star.alpha;
    ctx.fillStyle = "#b9d8df";
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;

  drawGrid();
  drawPickups();
  drawBullets();
  drawEnemies();
  drawChainArcs();
  drawAimLock();
  if (gameState === "playing" || gameState === "paused" || gameState === "upgrade") {
    drawForcefield();
    drawPlayer();
  }
  drawParticles();
  ctx.restore();
}

function drawGrid() {
  ctx.strokeStyle = "rgba(86,225,223,.025)";
  ctx.lineWidth = 1;
  const size = 64;
  const offsetX = (game.time * 3) % size;
  const offsetY = (game.time * 1.5) % size;
  for (let x = -size + offsetX; x < W + size; x += size) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = -size + offsetY; y < H + size; y += size) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
}

function drawShipPolygon(points, fill, stroke) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawShipPair(points, fill, stroke) {
  drawShipPolygon(points, fill, stroke);
  drawShipPolygon(points.map(([x, y]) => [x, -y]), fill, stroke);
}

function drawEngineFlare(x, y, glow) {
  ctx.save();
  ctx.globalAlpha = 0.65 + Math.sin(game.time * 24 + y) * 0.2;
  ctx.fillStyle = glow;
  ctx.shadowColor = glow;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(x, y - 2.2);
  ctx.lineTo(x - 7 - Math.sin(game.time * 18 + y) * 2, y);
  ctx.lineTo(x, y + 2.2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawShip(shipKey, x, y, angle, scale, alpha) {
  const colorway = skins.find(item => item.id === player.skinKey) || skins[0];
  const ship = shipSkins.find(item => item.id === shipKey) || shipSkins[0];
  const silhouette = shipSilhouettes[ship.style] || shipSilhouettes.interceptor;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  const engines = ship.style === "gunship" || ship.style === "arc" ? [-7, 0, 7] : [-5, 5];
  engines.forEach(y => {
    drawShipPolygon([[-12, y - 2.4], [-16, y - 3.2], [-20, y - 2], [-20, y + 2], [-16, y + 3.2], [-12, y + 2.4]], "#101a25", colorway.glow);
    drawEngineFlare(-20, y, colorway.glow);
  });
  drawShipPair(silhouette.wing, "#152534", colorway.glow);

  ctx.shadowColor = colorway.glow;
  ctx.shadowBlur = 15;
  drawShipPolygon(silhouette.body, colorway.hull, colorway.glow);
  ctx.shadowBlur = 0;
  drawShipPair(silhouette.armor, "#304353", colorway.glow);

  ctx.strokeStyle = "rgba(255,255,255,.48)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(...silhouette.trace[0]);
  for (let i = 1; i < silhouette.trace.length; i++) ctx.lineTo(...silhouette.trace[i]);
  ctx.moveTo(silhouette.trace[0][0], -silhouette.trace[0][1]);
  for (let i = 1; i < silhouette.trace.length; i++) ctx.lineTo(silhouette.trace[i][0], -silhouette.trace[i][1]);
  ctx.stroke();

  if (ship.style === "gunship") {
    [-1, 1].forEach(side => {
      ctx.fillStyle = "#25394a";
      ctx.strokeStyle = colorway.glow;
      ctx.fillRect(-10, side * 8 - 2.5, 14, 5);
      ctx.strokeRect(-10, side * 8 - 2.5, 14, 5);
      ctx.fillStyle = colorway.glow;
      ctx.fillRect(3, side * 8 - 1, 7, 2);
      ctx.fillRect(-7, side * 8 - 0.7, 2, 1.4);
    });
  } else if (ship.style === "manta") {
    silhouette.emitters.forEach(([x, y]) => {
      ctx.fillStyle = colorway.glow;
      ctx.shadowColor = colorway.glow;
      ctx.shadowBlur = 5;
      ctx.beginPath();
      ctx.arc(x, y, 1.15, 0, Math.PI * 2);
      ctx.arc(x, -y, 1.15, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;
  } else if (ship.style === "arc") {
    [-1, 1].forEach(side => {
      ctx.fillStyle = "#182a3a";
      ctx.strokeStyle = colorway.glow;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(-5, side * 15, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5, side * 15);
      ctx.lineTo(2, side * 8);
      ctx.lineTo(10, 0);
      ctx.stroke();
    });
  } else {
    ctx.strokeStyle = colorway.glow;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(6, -2.5); ctx.lineTo(-8, -2.5);
    ctx.moveTo(6, 2.5); ctx.lineTo(-8, 2.5);
    ctx.stroke();
  }

  drawShipPolygon([[14, 0], [8, -2.8], [2, -2], [-4, -1.4], [-7, 0], [-4, 1.4], [2, 2], [8, 2.8]], "#10212d", colorway.glow);
  ctx.strokeStyle = "rgba(255,255,255,.72)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(8, -1.2); ctx.lineTo(2, -0.7);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.55)";
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-13, -2); ctx.lineTo(-13, 2);
  ctx.stroke();
  ctx.restore();
}

function drawPlayer() {
  for (const companion of getCompanionShips()) {
    drawShip(companion.shipKey, companion.x, companion.y, companion.angle, 0.56, 0.88);
  }
  const alpha = player.invulnerable > 0 && Math.floor(player.invulnerable * 20) % 2 ? 0.45 : 1;
  drawShip(player.shipKey, player.x, player.y, player.angle, 1.12, alpha);
  if (player.dashCooldown > 0) {
    ctx.strokeStyle = "rgba(255,255,255,.12)";
    ctx.beginPath();
    ctx.arc(player.x, player.y, 25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2);
    ctx.stroke();
  }
}

function drawForcefield() {
  if (player.forcefieldLevel <= 0) return;
  const pulse = 0.9 + Math.sin(game.time * 4) * 0.1;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = pulse;
  ctx.fillStyle = "rgba(255,198,107,.035)";
  ctx.strokeStyle = "rgba(255,198,107,.58)";
  ctx.lineWidth = 1.5;
  ctx.shadowColor = "#ffc66b";
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(player.x, player.y, forcefieldRadius(), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawEnemies() {
  for (const enemy of game.enemies) {
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.rotate(enemy.angle || 0);
    ctx.shadowColor = enemy.color;
    ctx.shadowBlur = enemy === game.boss ? 28 : 8;
    ctx.fillStyle = enemy.hitFlash > 0 ? "#ffffff" : enemy.color;
    ctx.strokeStyle = enemy.color;
    ctx.lineWidth = 1;

    if (enemy === game.boss) {
      ctx.rotate(game.time * 0.25);
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const angle = i / 12 * Math.PI * 2;
        const radius = i % 2 ? 38 : 48;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.rotate(-game.time * 0.5);
      ctx.fillStyle = "#080b12";
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ff5d68";
      ctx.beginPath(); ctx.arc(0, 0, 31, 0, Math.PI * 2); ctx.stroke();
    } else if (enemy.type === "tank") {
      ctx.fillRect(-enemy.radius, -enemy.radius, enemy.radius * 2, enemy.radius * 2);
      ctx.strokeRect(-enemy.radius + 5, -enemy.radius + 5, enemy.radius * 2 - 10, enemy.radius * 2 - 10);
    } else if (enemy.type === "shooter") {
      ctx.beginPath();
      ctx.moveTo(enemy.radius, 0); ctx.lineTo(-enemy.radius, -enemy.radius); ctx.lineTo(-enemy.radius * 0.4, 0); ctx.lineTo(-enemy.radius, enemy.radius); ctx.closePath();
      ctx.fill();
    } else if (enemy.type === "hunter") {
      ctx.beginPath();
      ctx.moveTo(enemy.radius, 0); ctx.lineTo(-enemy.radius, enemy.radius * 0.8); ctx.lineTo(-enemy.radius * 0.5, 0); ctx.lineTo(-enemy.radius, -enemy.radius * 0.8); ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = i / 6 * Math.PI * 2;
        const x = Math.cos(angle) * enemy.radius;
        const y = Math.sin(angle) * enemy.radius;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    if (enemy !== game.boss && enemy.health < enemy.maxHealth) {
      ctx.fillStyle = "rgba(255,255,255,.12)";
      ctx.fillRect(enemy.x - enemy.radius, enemy.y - enemy.radius - 8, enemy.radius * 2, 2);
      ctx.fillStyle = enemy.color;
      ctx.fillRect(enemy.x - enemy.radius, enemy.y - enemy.radius - 8, enemy.radius * 2 * enemy.health / enemy.maxHealth, 2);
    }
  }
}

function drawAimLock() {
  const target = game.aimTarget;
  if (!target || !["playing", "paused", "upgrade"].includes(gameState)) return;
  const radius = target.radius + 9;
  ctx.save();
  ctx.strokeStyle = "rgba(86,225,223,.85)";
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 5]);
  ctx.beginPath();
  ctx.arc(target.x, target.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(target.x, target.y);
    ctx.rotate(i * Math.PI / 2);
    ctx.moveTo(radius - 1, -4);
    ctx.lineTo(radius + 5, -4);
    ctx.lineTo(radius + 5, 4);
    ctx.lineTo(radius - 1, 4);
    ctx.restore();
  }
  ctx.stroke();
  ctx.restore();
}

function drawChainArcs() {
  if (!game.arcs.length) return;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const arc of game.arcs) {
    const dx = arc.toX - arc.fromX;
    const dy = arc.toY - arc.fromY;
    const length = Math.hypot(dx, dy) || 1;
    const perpX = -dy / length;
    const perpY = dx / length;
    const alpha = arc.life / arc.maxLife;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#75c9ff";
    ctx.shadowColor = "#56aaff";
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(arc.fromX, arc.fromY);
    for (let segment = 1; segment < 4; segment++) {
      const progress = segment / 4;
      const offset = Math.sin(arc.phase + segment * 2.7) * Math.min(12, length * 0.12);
      ctx.lineTo(
        arc.fromX + dx * progress + perpX * offset,
        arc.fromY + dy * progress + perpY * offset
      );
    }
    ctx.lineTo(arc.toX, arc.toY);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBullets() {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const bullet of game.bullets) {
    const color = bullet.crit ? "#f4df86" : bullet.color;
    ctx.save();
    ctx.translate(bullet.x, bullet.y);
    ctx.rotate(Math.atan2(bullet.vy, bullet.vx));
    ctx.shadowColor = bullet.crit ? "#f4df86" : bullet.glow;
    ctx.shadowBlur = bullet.style === "lance" ? 16 : 9;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;

    if (bullet.style === "scatter") {
      ctx.beginPath();
      ctx.moveTo(5, 0);
      ctx.lineTo(-3, -0.8);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-3, 0.8);
      ctx.closePath();
      ctx.fill();
    } else if (bullet.style === "lance") {
      ctx.lineCap = "round";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(13, 0);
      ctx.lineTo(-34, 0);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(-31, 0);
      ctx.stroke();
    } else if (bullet.style === "nova") {
      ctx.rotate(game.time * 2);
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(0, 2);
      ctx.lineTo(-8, 0);
      ctx.lineTo(0, -2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(-6, 0);
      ctx.stroke();
    } else if (bullet.style === "arc") {
      ctx.lineWidth = 2.2;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(2, -2);
      ctx.lineTo(-1, 2);
      ctx.lineTo(-5, -2);
      ctx.lineTo(-9, 1);
      ctx.lineTo(-13, 0);
      ctx.stroke();
    } else {
      ctx.lineWidth = bullet.crit ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-13, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
  for (const bullet of game.enemyBullets) {
    ctx.fillStyle = "#ff6f82";
    ctx.shadowColor = "#ff5d68";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPickups() {
  for (const pickup of game.pickups) {
    ctx.save();
    ctx.translate(pickup.x, pickup.y);
    ctx.rotate(pickup.phase);
    ctx.globalAlpha = 0.72 + Math.sin(pickup.phase * 1.7) * 0.2;
    ctx.strokeStyle = "#f4df86";
    ctx.fillStyle = "rgba(244,223,134,.2)";
    ctx.shadowColor = "#fff0a8";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(0, -pickup.radius);
    ctx.lineTo(pickup.radius, 0);
    ctx.lineTo(0, pickup.radius);
    ctx.lineTo(-pickup.radius, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff8d8";
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
}

function drawParticles() {
  ctx.save();
  for (const particle of game.particles) {
    const alpha = Math.max(0, particle.life / particle.maxLife);
    ctx.globalAlpha = alpha;
    if (particle.text) {
      ctx.fillStyle = particle.color;
      ctx.font = "700 9px Arial";
      ctx.textAlign = "center";
      ctx.fillText(particle.text, particle.x, particle.y);
    } else {
      ctx.fillStyle = particle.color;
      ctx.fillRect(particle.x - particle.size / 2, particle.y - particle.size / 2, particle.size, particle.size);
    }
  }
  ctx.restore();
}

function loop(timestamp) {
  const dt = Math.min(0.033, (timestamp - lastTime) / 1000 || 0);
  lastTime = timestamp;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener("resize", () => {
  resize();
  createBackground();
});
window.addEventListener("keydown", event => {
  keys[event.code] = true;
  if (event.code === "Escape" || event.code === "KeyP") {
    if (gameState === "playing" || gameState === "paused") togglePause();
    else if (gameState === "menu") showMenuScreen("startScreen");
  }
  if (event.code === "Space" && gameState === "playing") event.preventDefault();
  if ((event.code === "ShiftLeft" || event.code === "ShiftRight") && gameState === "playing") {
    event.preventDefault();
    dash();
  }
});
window.addEventListener("keyup", event => { keys[event.code] = false; });
window.addEventListener("mousemove", event => {
  mouse.x = event.clientX;
  mouse.y = event.clientY;
});
window.addEventListener("pointermove", event => {
  mouse.x = event.clientX;
  mouse.y = event.clientY;
});
canvas.addEventListener("pointerdown", event => {
  if (event.button !== 0) return;
  mouse.down = true;
  canvas.setPointerCapture(event.pointerId);
});
window.addEventListener("pointerup", event => {
  if (event.button === 0) mouse.down = false;
});
window.addEventListener("pointercancel", () => { mouse.down = false; });
window.addEventListener("blur", () => {
  mouse.down = false;
  for (const key of Object.keys(keys)) keys[key] = false;
});
canvas.addEventListener("contextmenu", event => event.preventDefault());

document.getElementById("endlessButton").addEventListener("click", () => startGame("endless"));
document.getElementById("chaptersButton").addEventListener("click", openChapterSelect);
document.getElementById("hangarButton").addEventListener("click", openHangar);
document.getElementById("restartButton").addEventListener("click", () => startGame(game.mode, game.chapter));
document.getElementById("restartFromPause").addEventListener("click", () => startGame(game.mode, game.chapter));
document.getElementById("resumeButton").addEventListener("click", togglePause);
document.getElementById("homeFromPause").addEventListener("click", returnHomeFromPause);
document.getElementById("pauseButton").addEventListener("click", togglePause);
document.getElementById("gameOverMenu").addEventListener("click", () => showMenuScreen());
document.getElementById("returnToMenu").addEventListener("click", () => showMenuScreen());
document.getElementById("continueChapter").addEventListener("click", () => {
  if (game.chapter < chapters.length) startGame("chapters", game.chapter + 1);
  else showMenuScreen();
});
document.querySelectorAll("[data-menu-back]").forEach(button => button.addEventListener("click", () => showMenuScreen()));
document.querySelectorAll(".hangar-tab").forEach(button => button.addEventListener("click", () => setHangarTab(button.dataset.tab)));
document.getElementById("soundButton").addEventListener("click", () => {
  audioEnabled = !audioEnabled;
  document.getElementById("soundIcon").textContent = audioEnabled ? "♪" : "×";
});

resize();
const bestScoreResetVersion = "1";
if (localStorage.getItem("voidDriftBestResetVersion") !== bestScoreResetVersion) {
  localStorage.setItem("voidDriftBest", "0");
  localStorage.setItem("voidDriftBestResetVersion", bestScoreResetVersion);
}
const storedBest = Number(localStorage.getItem("voidDriftBest") || 0);
const savedBest = Number.isFinite(storedBest) ? Math.max(0, storedBest) : 0;
if (!Number.isFinite(storedBest)) localStorage.setItem("voidDriftBest", "0");
ui.bestScore.textContent = String(savedBest).padStart(6, "0");
updateWallet();
draw();
requestAnimationFrame(loop);
