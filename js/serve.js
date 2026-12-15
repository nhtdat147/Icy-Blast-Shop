// ===== PHẦN 2: bán kem. Mỗi khách gọi 1 đến MAX_CONES cây kem, mỗi cây có vài viên và 0-1 topping =====
const $ = id => document.getElementById(id);
let customers, customerIdx, cups, act, lastResult, lastMoneyChange, shownIdx, lastFlavor, servingFlavors;
let clockMin = null; // giờ trong game, tính bằng phút từ 0:00 (null = chưa mở cửa)
let statusResetTimer = null;
let orderTimerInterval = null, orderDeadline = null, pausedOrderRemaining = null;
const WRONG_ORDER_PENALTY = 10;
const ORDER_TIME_LIMIT = 30, ORDER_TIME_PENALTY = 10;
const report = { served: 0, missed: 0, earned: 0, wrongOrders: 0, wrongPenalty: 0, timedOut: 0, timePenalty: 0, leftover: 0, leftoverPenalty: 0, results: [] };
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pickOf = arr => arr[Math.floor(Math.random() * arr.length)];
const fmtClock = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");

function clearStatusReset() {
  if (statusResetTimer !== null) clearTimeout(statusResetTimer);
  statusResetTimer = null;
}

function stopOrderTimer() {
  if (orderTimerInterval !== null) clearInterval(orderTimerInterval);
  orderTimerInterval = null;
  orderDeadline = null;
  pausedOrderRemaining = null;
}

function pauseOrderTimer() {
  if (orderDeadline === null) return;
  updateOrderTimer();
  pausedOrderRemaining = Math.max(0, orderDeadline - Date.now());
  if (orderTimerInterval !== null) clearInterval(orderTimerInterval);
  orderTimerInterval = null;
  orderDeadline = null;
}

function resumeOrderTimer() {
  if (pausedOrderRemaining === null) return;
  orderDeadline = Date.now() + pausedOrderRemaining;
  pausedOrderRemaining = null;
  orderTimerInterval = setInterval(updateOrderTimer, 1000);
  updateOrderTimer();
}

function updateOrderTimer() {
  if (orderDeadline === null) return;
  const now = Date.now();
  if (now >= orderDeadline) {
    const elapsedIntervals = Math.floor((now - orderDeadline) / (ORDER_TIME_LIMIT * 1000)) + 1;
    const penalty = elapsedIntervals * ORDER_TIME_PENALTY;
    orderDeadline += elapsedIntervals * ORDER_TIME_LIMIT * 1000;
    report.timedOut += elapsedIntervals;
    report.timePenalty += penalty;
    state.money -= penalty;
    saveState();
    lastResult = "Quá thời gian làm đơn!";
    lastMoneyChange = `-${penalty} xu`;
    $("serveStatusText").textContent = lastResult;
    $("serveMoneyText").textContent = lastMoneyChange;
    updateHeader();
  }
  $("orderCountdown").textContent = Math.max(0, Math.ceil((orderDeadline - Date.now()) / 1000));
}

function scheduleStatusReset() {
  clearStatusReset();
  const order = customerIdx, status = lastResult, money = lastMoneyChange;
  statusResetTimer = setTimeout(() => {
    statusResetTimer = null;
    if (customerIdx !== order || lastResult !== status || lastMoneyChange !== money || $("screen-serve").hidden) return;
    lastResult = "Đang làm đơn.";
    lastMoneyChange = "0 xu";
    renderServe();
  }, 2000);
}

$("deliverBtn").addEventListener("click", deliver);
$("skipBtn").addEventListener("click", skipCustomer);
$("coneAddBtn").addEventListener("click", () => {            // + cây kem
  if (cups.length >= MAX_CONES) return;
  cups.push({ scoops: [], topping: 0 }); act = cups.length - 1; renderServe();
});
$("delConeBtn").addEventListener("click", removeSelectedPart);
$("cupBox").addEventListener("click", e => {                                  // chọn cây đang làm
  const w = e.target.closest(".conewrap");
  if (w) { act = +w.dataset.k; renderServe(); }
});

function removeSelectedPart() {
  const cone = cups[act];
  if (cone.scoops.length) {
    const flavor = cone.scoops.pop();
    state.stock[flavor]++;
    if (!cone.scoops.length) cone.topping = 0;
    lastResult = `Đã bỏ viên kem ${INGREDIENTS[flavor].name} trên cùng.`;
  } else if (cups.length > 1) {
    cups.splice(act, 1);
    act = Math.min(act, cups.length - 1);
    lastResult = "Đã xóa cây ốc quế trống.";
  } else {
    lastResult = "Cần giữ lại ít nhất một cây ốc quế.";
  }
  lastMoneyChange = "0 xu";
  renderServe();
  scheduleStatusReset();
}

function newCups() { cups = [{ scoops: [], topping: 0 }]; act = 0; }

function startServe() {
  clearStatusReset();
  stopOrderTimer();
  servingFlavors = unlockedFlavors().filter(i => state.stock[i] > 0);
  if (!servingFlavors.length) throw new Error("Cannot open the shop without at least one flavor in stock.");
  customers = Array.from({ length: rand(MIN_CUSTOMERS, MAX_CUSTOMERS) }, makeOrder);
  customerIdx = 0; lastResult = "Đang làm đơn."; lastMoneyChange = "0 xu"; shownIdx = -1; newCups();
  lastFlavor = unlockedFlavors()[0];
  report.served = report.missed = report.earned = report.wrongOrders = report.wrongPenalty = 0;
  report.timedOut = report.timePenalty = 0;
  report.leftover = report.leftoverPenalty = 0; report.results = [];
  clockMin = OPEN_HOUR * 60; // mở cửa
  orderTimerInterval = setInterval(updateOrderTimer, 1000);
  if (arrive()) renderServe();
}

// Một đơn: { cones: [{ scoops: [vị...], topping }], face }
function makeOrder() {
  const fl = servingFlavors, tops = unlockedToppings();
  const n = 1 + Math.floor(Math.random() ** 1.5 * MAX_CONES);
  const cones = Array.from({ length: n }, () => ({
    scoops: Array.from({ length: rand(1, MAX_SCOOPS) }, () => pickOf(fl)),
    topping: tops.length && Math.random() < 0.5 ? pickOf(tops) : 0,
  }));
  return { cones, face: rand(0, faceCount() - 1) };
}

const coneKey = c => [...c.scoops].sort().join() + "|" + c.topping;
const conePrice = c => c.scoops.length * PRICE_PER_SCOOP + (c.topping ? PRICE_TOPPING : 0);
const priceOf = o => o.cones.reduce((s, c) => s + conePrice(c), 0);
const coneLabel = c => c.scoops.map(i => INGREDIENTS[i].name).join(" + ") + (c.topping ? " + " + TOPPINGS[c.topping].name : "");
function sameOrder(o) {
  const mine = cups.filter(c => c.scoops.length).map(coneKey).sort().join(";");
  return mine === o.cones.map(coneKey).sort().join(";");
}

function addToCup(i) {
  const cone = cups[act];
  if (state.stock[i] <= 0 || cone.scoops.length >= MAX_SCOOPS) return;
  state.stock[i]--; cone.scoops.push(i); clockMin += MIN_PER_SCOOP; sfx("place"); renderServe();
}
function returnCupToStock() { cups.forEach(c => c.scoops.forEach(i => state.stock[i]++)); newCups(); }

function deliver() {
  updateOrderTimer();
  if (!cups.some(c => c.scoops.length)) {
    lastResult = "Chưa có cây kem nào.";
    lastMoneyChange = "0 xu";
    renderServe();
    scheduleStatusReset();
    return;
  }
  const o = customers[customerIdx], ok = sameOrder(o);
  if (ok) {
    state.money += priceOf(o); report.earned += priceOf(o); report.served++;
    lastResult = "Đúng rồi!";
    lastMoneyChange = `+${priceOf(o)} xu`;
    sfx("ok");
  } else {
    report.missed++; report.wrongOrders++; report.wrongPenalty += WRONG_ORDER_PENALTY;
    state.money -= WRONG_ORDER_PENALTY;
    lastResult = "Sai món, khách bỏ đi và nguyên liệu bị bỏ phí.";
    lastMoneyChange = `-${WRONG_ORDER_PENALTY} xu`;
    sfx("wrong");
  }
  report.results.push(ok);
  clockMin += MIN_PER_DELIVER; newCups(); nextCustomer();
}
function skipCustomer() {
  updateOrderTimer();
  returnCupToStock(); report.missed++; report.results.push(false);
  lastResult = "Bạn đã bỏ qua khách này.";
  lastMoneyChange = "0 xu";
  nextCustomer();
}
function nextCustomer() {
  saveState();
  if (++customerIdx >= customers.length) endDay();   // hết khách thì đóng cửa
  else if (arrive()) {
    renderServe();
    scheduleStatusReset();
  }
}

// Khách tiếp theo đến sau một khoảng chờ. Quá giờ đóng cửa thì đóng, khách còn lại tính là không phục vụ.
function arrive() {
  clockMin += customerIdx === 0 ? rand(5, 20) : rand(GAP_MIN, GAP_MAX);
  if (clockMin < CLOSE_HOUR * 60) {
    orderDeadline = Date.now() + ORDER_TIME_LIMIT * 1000;
    updateOrderTimer();
    return true;
  }
  clockMin = CLOSE_HOUR * 60;
  const left = customers.length - customerIdx;
  report.missed += left; report.results.push(...Array(left).fill(false));
  endDay();
  return false;
}

function renderServe() {
  const o = customers[customerIdx], cone = cups[act];
  $("customerTitle").textContent = `Khách ${customerIdx + 1}/${customers.length}`;
  $("rcTime").textContent = "Giờ: " + fmtClock(clockMin);
  if (shownIdx !== customerIdx) { $("customerFace").innerHTML = faceHTML(o.face); shownIdx = customerIdx; }
  const orderItems = o.cones.map((c, k) =>
    `<div class="rc-item">${coneSVG(c.scoops, c.topping)}<div><b>Cây ${k + 1}</b><br>${coneLabel(c)}</div><span class="rc-price">${conePrice(c)} xu</span></div>`);
  $("orderBox").innerHTML = orderItems.join("");
  $("orderPreview").innerHTML = o.cones.map(c => `<div class="order-preview-item">${coneSVG(c.scoops, c.topping)}</div>`).join("");
  $("priceNum").textContent = priceOf(o);
  $("cupBox").innerHTML = cups.map((c, k) =>
    `<div class="conewrap${k === act ? " act" : ""}" data-k="${k}">${coneSVG(c.scoops, c.topping)}<span class="cap">Cây ${k + 1}</span></div>`).join("");

  const empty = cups.length === 1 && !cone.scoops.length && !cone.topping;
  $("coneIcon").innerHTML = coneSVG([], 0);
  $("coneAddBtn").disabled = cups.length >= MAX_CONES;
  $("delConeBtn").disabled = empty;
  $("removeLabel").textContent = cone.scoops.length ? "Bỏ viên trên cùng" : "Xóa cây trống";
  $("deliverBtn").disabled = !cups.some(c => c.scoops.length);

  const pick = $("pickBox"); pick.innerHTML = "";
  unlockedFlavors().forEach(i => {
    const b = document.createElement("button");
    b.className = "ingredient" + (i === lastFlavor ? " sel" : "");
    b.innerHTML = `${iconHTML(INGREDIENTS[i], INGREDIENTS[i].color)}${INGREDIENTS[i].name} ×${state.stock[i]}`;
    b.disabled = state.stock[i] <= 0 || cone.scoops.length >= MAX_SCOOPS;
    b.addEventListener("click", () => { lastFlavor = i; addToCup(i); });
    pick.appendChild(b);
  });

  const tops = unlockedToppings();
  $("toppingPanel").hidden = !tops.length;
  const tb = $("toppingBox"); tb.innerHTML = "";
  [0, ...tops].forEach(t => {
    const b = document.createElement("button");
    b.className = "ingredient" + (cone.topping === t ? " sel" : "");
    b.innerHTML = t ? `${toppingIconHTML(t)}<span>${TOPPINGS[t].name}</span>` : `<span class="topping-none" aria-hidden="true">—</span><span>Không</span>`;
    b.addEventListener("click", () => { cone.topping = t; renderServe(); });
    tb.appendChild(b);
  });
  $("serveStatusText").textContent = lastResult || "Đang làm đơn.";
  $("serveMoneyText").textContent = lastMoneyChange || "0 xu";
  updateHeader();
}