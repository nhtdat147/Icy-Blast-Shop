// ===== PHẦN 2: bán kem. Mỗi khách gọi 1 đến MAX_CONES cây kem, mỗi cây có vài viên và 0-1 topping =====
const $ = id => document.getElementById(id);
let customers, customerIdx, cups, act, lastResult, shownIdx, lastFlavor;
let clockMin = null; // giờ trong game, tính bằng phút từ 0:00 (null = chưa mở cửa)
const report = { served: 0, missed: 0, earned: 0, leftover: 0, results: [] };
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pickOf = arr => arr[Math.floor(Math.random() * arr.length)];
const fmtClock = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");

$("deliverBtn").addEventListener("click", deliver);
$("skipBtn").addEventListener("click", skipCustomer);
$("coneAddBtn").addEventListener("click", () => {            // + cây kem
  if (cups.length >= MAX_CONES) return;
  cups.push({ scoops: [], topping: 0 }); act = cups.length - 1; renderServe();
});
$("coneSubBtn").addEventListener("click", () => removeCone(cups.length - 1)); // - cây kem (cây cuối)
$("delConeBtn").addEventListener("click", () => removeCone(act));             // ✕ xóa cây đang chọn
$("scoopAddBtn").addEventListener("click", () => addToCup(lastFlavor));       // + viên (vị vừa chọn)
$("scoopSubBtn").addEventListener("click", () => {                            // - viên trên cùng
  const cone = cups[act];
  if (!cone.scoops.length) return;
  state.stock[cone.scoops.pop()]++;
  if (!cone.scoops.length) cone.topping = 0;
  renderServe();
});
$("cupBox").addEventListener("click", e => {                                  // chọn cây đang làm
  const w = e.target.closest(".conewrap");
  if (w) { act = +w.dataset.k; renderServe(); }
});

function removeCone(k) { // xóa cây k, trả nguyên liệu về kho
  cups[k].scoops.forEach(i => state.stock[i]++);
  if (cups.length > 1) { cups.splice(k, 1); if (k < act) act--; act = Math.min(act, cups.length - 1); }
  else cups[0] = { scoops: [], topping: 0 };
  renderServe();
}

function newCups() { cups = [{ scoops: [], topping: 0 }]; act = 0; }

function startServe() {
  customers = Array.from({ length: rand(MIN_CUSTOMERS, MAX_CUSTOMERS) }, makeOrder);
  customerIdx = 0; lastResult = ""; shownIdx = -1; newCups();
  lastFlavor = unlockedFlavors()[0];
  report.served = report.missed = report.earned = report.leftover = 0; report.results = [];
  clockMin = OPEN_HOUR * 60; // mở cửa
  if (arrive()) renderServe();
}

// Một đơn: { cones: [{ scoops: [vị...], topping }], face }
function makeOrder() {
  const fl = unlockedFlavors(), tops = unlockedToppings();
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
  if (!cups.some(c => c.scoops.length)) { lastResult = "Chưa có cây kem nào."; renderServe(); return; }
  const o = customers[customerIdx], ok = sameOrder(o);
  if (ok) {
    state.money += priceOf(o); report.earned += priceOf(o); report.served++;
    lastResult = `Đúng rồi! +${priceOf(o)} xu.`; sfx("ok");
  } else {
    report.missed++; lastResult = "Sai món, khách bỏ đi và nguyên liệu bị bỏ phí."; sfx("wrong");
  }
  report.results.push(ok);
  clockMin += MIN_PER_DELIVER; newCups(); nextCustomer();
}
function skipCustomer() {
  returnCupToStock(); report.missed++; report.results.push(false);
  lastResult = "Bạn đã bỏ qua khách này.";
  nextCustomer();
}
function nextCustomer() {
  saveState();
  if (++customerIdx >= customers.length) endDay();   // hết khách thì đóng cửa
  else if (arrive()) renderServe();
}

// Khách tiếp theo đến sau một khoảng chờ. Quá giờ đóng cửa thì đóng, khách còn lại tính là không phục vụ.
function arrive() {
  clockMin += customerIdx === 0 ? rand(5, 20) : rand(GAP_MIN, GAP_MAX);
  if (clockMin < CLOSE_HOUR * 60) return true;
  clockMin = CLOSE_HOUR * 60;
  const left = customers.length - customerIdx;
  report.missed += left; report.results.push(...Array(left).fill(false));
  endDay();
  return false;
}

function scoopIcon(color) {
  return `<svg viewBox="0 0 40 40" width="38" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="${color}" stroke="rgba(0,0,0,.2)" stroke-width="2"/><ellipse cx="14" cy="13" rx="5" ry="3" fill="#fff" opacity=".45"/></svg>`;
}

function renderServe() {
  const o = customers[customerIdx], cone = cups[act];
  $("customerTitle").textContent = `Khách ${customerIdx + 1}/${customers.length}`;
  $("rcTime").textContent = "Giờ: " + fmtClock(clockMin);
  if (shownIdx !== customerIdx) { $("customerFace").innerHTML = faceHTML(o.face); shownIdx = customerIdx; }
  $("orderBox").innerHTML = o.cones.map((c, k) =>
    `<div class="rc-item">${coneSVG(c.scoops, c.topping)}<div><b>Cây ${k + 1}</b><br>${coneLabel(c)}</div><span class="rc-price">${conePrice(c)} xu</span></div>`).join("");
  $("priceNum").textContent = priceOf(o);
  $("cupBox").innerHTML = cups.map((c, k) =>
    `<div class="conewrap${k === act ? " act" : ""}" data-k="${k}">${coneSVG(c.scoops, c.topping)}<span class="cap">Cây ${k + 1}</span></div>`).join("");

  const empty = cups.length === 1 && !cone.scoops.length && !cone.topping;
  $("coneIcon").innerHTML = coneSVG([], 0);
  $("scoopIcon").innerHTML = scoopIcon(INGREDIENTS[lastFlavor].color);
  $("coneAddBtn").disabled = cups.length >= MAX_CONES;
  $("coneSubBtn").disabled = empty;
  $("delConeBtn").disabled = empty;
  $("scoopAddBtn").disabled = state.stock[lastFlavor] <= 0 || cone.scoops.length >= MAX_SCOOPS;
  $("scoopSubBtn").disabled = !cone.scoops.length;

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
    b.textContent = t ? TOPPINGS[t].name : "Không";
    b.addEventListener("click", () => { cone.topping = t; renderServe(); });
    tb.appendChild(b);
  });
  $("serveMsg").textContent = lastResult;
  updateHeader();
}