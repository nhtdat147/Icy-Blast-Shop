// ===== Trạng thái giữ qua các ngày + bảng điểm (localStorage) =====
const SAVE_KEY = "iceCreamShopSave", SCORE_KEY = "iceCreamShopScores";
const state = { day: 1, money: 0, level: 1, stock: Array(INGREDIENTS.length).fill(0), player: "", shop: "" };

const unlockedFlavors = () => LEVELS[state.level].flavors;
const unlockedToppings = () => LEVELS[state.level].toppings;

function saveState() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {} }

function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    if (!s) return;
    if (Number.isInteger(s.day)) state.day = s.day;
    if (Number.isInteger(s.money)) state.money = s.money;
    if (Number.isInteger(s.level) && LEVELS[s.level]) state.level = s.level;
    if (Array.isArray(s.stock) && s.stock.length === INGREDIENTS.length) state.stock = s.stock;
    if (typeof s.player === "string") state.player = s.player;
    if (typeof s.shop === "string") state.shop = s.shop;
  } catch (e) {}
}

function resetProgress() { // giữ tên người chơi và tên tiệm
  state.day = 1; state.money = 0; state.level = 1;
  state.stock = Array(INGREDIENTS.length).fill(0);
  saveState();
}

function loadScores() {
  try { return JSON.parse(localStorage.getItem(SCORE_KEY) || "[]"); } catch (e) { return []; }
}
function addScore() {
  const list = loadScores();
  list.push({ player: state.player, shop: state.shop, money: state.money, day: state.day });
  list.sort((a, b) => b.money - a.money);
  try { localStorage.setItem(SCORE_KEY, JSON.stringify(list.slice(0, 10))); } catch (e) {}
}