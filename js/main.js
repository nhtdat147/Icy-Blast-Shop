// ===== Điều khiển màn hình: Bắt đầu -> Thu thập -> Bán hàng -> Tổng kết (+ nâng cấp, bảng điểm) =====
const screenNames = ["start", "collect", "serve", "summary", "scores", "paused"];
let lastGame = "collect", afterScores = () => showScreen(lastGame);
let pausedScreen = null;

function showScreen(name) {
  if (name !== "scores" && name !== "start" && name !== "paused") lastGame = name;
  screenNames.forEach(k => { $("screen-" + k).hidden = (k !== name); });
  updateHeader();
}
function updateHeader() {
  $("shopTitle").textContent = state.shop || "Tiệm kem";
  $("dayNum").textContent = state.day;
  $("moneyNum").textContent = state.money;
  $("levelNum").textContent = state.level;
  $("clockNum").textContent = clockMin === null ? "Chuẩn bị" : fmtClock(clockMin);
  $("pauseBtn").hidden = !state.player || !$("screen-start").hidden;
  $("pauseBtn").textContent = pausedScreen === null ? "Dừng chơi" : "Tiếp tục";
  $("scoresBtn").disabled = pausedScreen !== null;
  $("resetBtn").disabled = pausedScreen !== null;
}
function toggleGamePause() {
  if (pausedScreen !== null) {
    const screen = pausedScreen;
    pausedScreen = null;
    resumeOrderTimer();
    showScreen(screen);
    return;
  }
  pausedScreen = screenNames.find(name => name !== "paused" && !$("screen-" + name).hidden) || lastGame;
  pauseOrderTimer();
  showScreen("paused");
}
function goCollect() { stopOrderTimer(); clockMin = null; showScreen("collect"); startCollect(); }
function goServe() { saveState(); showScreen("serve"); startServe(); }

function endDay() {
  clearStatusReset();
  stopOrderTimer();
  report.leftover = state.stock.reduce((a, b) => a + b, 0);
  report.leftoverPenalty = Math.floor(report.leftover / 2);
  state.money -= report.leftoverPenalty;
  state.stock = Array(INGREDIENTS.length).fill(0);            // ngày mới bắt đầu với kho trống
  saveState();
  $("sumLeftover").textContent = report.leftoverPenalty ? `-${report.leftoverPenalty}` : "0";
  $("sumWrongCount").textContent = report.wrongOrders;
  $("sumWrongPenalty").textContent = report.wrongPenalty ? `-${report.wrongPenalty}` : "0";
  $("sumTimedCount").textContent = report.timedOut;
  $("sumTimePenalty").textContent = report.timePenalty ? `-${report.timePenalty}` : "0";
  $("sumClose").textContent = fmtClock(clockMin);
  $("sumOpen").textContent = fmtClock(OPEN_HOUR * 60);
  $("sumLeftCount").textContent = report.leftover;
  $("sumToday").textContent = report.earned - report.wrongPenalty - report.timePenalty - report.leftoverPenalty;
  $("billShop").textContent = state.shop || "Tiệm kem";
  $("sumDots").innerHTML = report.results.map(ok => `<span class="dotc ${ok ? "ok" : "no"}">${ok ? "✓" : "✗"}</span>`).join("");
  $("sumDay").textContent = state.day;
  $("sumServed").textContent = report.served;
  $("sumMissed").textContent = report.missed;
  $("sumEarned").textContent = report.earned;
  $("upgradeReward").hidden = true;
  $("upgradeReward").innerHTML = "";
  renderUpgrade();
  showScreen("summary");
}

// ----- Nâng cấp -----
function renderUpgrade() {
  $("sumMoney").textContent = state.money;
  const next = LEVELS[state.level + 1], btn = $("upgradeBtn");
  if (!next) { $("upgradeText").textContent = "Tiệm đã đạt cấp tối đa!"; btn.hidden = true; return; }
  const now = LEVELS[state.level];
  const newFl = next.flavors.filter(f => !now.flavors.includes(f)).map(f => "kem " + INGREDIENTS[f].name);
  const newTop = next.toppings.filter(t => !now.toppings.includes(t)).map(t => "topping " + TOPPINGS[t].name);
  $("upgradeText").textContent = `Lên cấp ${state.level + 1} mở khóa: ${[...newFl, ...newTop].join(", ")}. Giá: ${next.cost} xu.`;
  btn.hidden = false;
  btn.disabled = state.money < next.cost;
}
$("upgradeBtn").addEventListener("click", () => {
  const next = LEVELS[state.level + 1];
  if (!next || state.money < next.cost) return;
  const current = LEVELS[state.level];
  const newFlavors = next.flavors.filter(f => !current.flavors.includes(f));
  const newToppings = next.toppings.filter(t => !current.toppings.includes(t));
  state.money -= next.cost; state.level++;
  saveState(); sfx("buy"); updateHeader(); renderUpgrade();
  const reward = $("upgradeReward");
  const items = [
    ...newFlavors.map(f => `<span class="unlock-item">${coneSVG([f], 0)}<span>Kem ${INGREDIENTS[f].name}</span></span>`),
    ...newToppings.map(t => `<span class="unlock-item">${toppingIconHTML(t)}<span>${TOPPINGS[t].name}</span></span>`),
  ];
  reward.innerHTML = `<h3>Đã mở khóa ở cấp ${state.level}!</h3><div class="unlock-items">${items.join("")}</div>`;
  reward.hidden = items.length === 0;
});

// ----- Bảng điểm -----
function renderScores() {
  const list = loadScores(), ol = $("scoreList");
  ol.innerHTML = list.length ? "" : "<li>Chưa có điểm nào.</li>";
  list.forEach(s => {
    const li = document.createElement("li");
    li.textContent = `${s.player} (${s.shop}): ${s.money} xu, ${s.day} ngày`;
    ol.appendChild(li);
  });
}
function openScores(back) { afterScores = back; renderScores(); showScreen("scores"); }
$("scoresBtn").addEventListener("click", () => openScores(() => showScreen(lastGame)));
$("scoresBackBtn").addEventListener("click", () => afterScores());
$("pauseBtn").addEventListener("click", toggleGamePause);
$("resumeBtn").addEventListener("click", toggleGamePause);
$("saveScoreBtn").addEventListener("click", () => {
  addScore(); resetProgress();
  openScores(goCollect);
});

// ----- Bắt đầu / chơi mới / âm thanh -----
function openStart() {
  $("playerInput").value = state.player; $("shopInput").value = state.shop;
  showScreen("start");
}
$("startBtn").addEventListener("click", () => {
  state.player = $("playerInput").value.trim() || "Người chơi";
  state.shop = $("shopInput").value.trim() || "Tiệm kem";
  saveState(); goCollect();
});
$("nextDayBtn").addEventListener("click", () => { state.day++; saveState(); goCollect(); });
$("resetBtn").addEventListener("click", () => {
  if (confirm("Xóa tiến trình và chơi lại từ ngày 1? (Bảng điểm vẫn được giữ)")) { stopOrderTimer(); resetProgress(); openStart(); }
});
$("muteBtn").addEventListener("click", () => {
  muted = !muted; $("muteBtn").textContent = muted ? "🔇" : "🔊";
});

loadState();
if (state.player) goCollect(); else openStart();