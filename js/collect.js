// ===== PHẦN 1: puzzle lấy nguyên liệu =====
let grid, block, blocksLeft, collectOver;

const boardEl = document.getElementById("board");
const blockEl = document.getElementById("block");
const stockEl = document.getElementById("stock");
const blocksLeftEl = document.getElementById("blocksLeft");
const collectMsgEl = document.getElementById("collectMsg");
const finishCollectBtn = document.getElementById("finishCollectBtn");
const cellEls = [];
boardEl.style.setProperty("--n", N);

// Tạo 64 ô một lần duy nhất
for (let r = 0; r < N; r++) {
  for (let c = 0; c < N; c++) {
    const el = document.createElement("div");
    el.className = "cell";
    el.addEventListener("mouseenter", () => showPreview(r, c));
    el.addEventListener("mouseleave", clearPreview);
    el.addEventListener("click", () => onCellClick(r, c));
    boardEl.appendChild(el);
    cellEls.push(el);
  }
}
finishCollectBtn.addEventListener("click", () => goServe());

function startCollect() {
  grid = Array.from({ length: N }, () => Array(N).fill(0));
  blocksLeft = BLOCKS_PER_DAY;
  collectOver = false;
  block = randomBlock();
  collectMsgEl.textContent = "";
  finishCollectBtn.classList.remove("attention");
  renderCollect();
}

function randomBlock() {
  const cells = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  const fl = unlockedFlavors();
  const color = fl[Math.floor(Math.random() * fl.length)]; // chỉ dùng vị đã mở khóa
  return { cells, color };
}

// ----- Logic bảng -----
function canPlace(b, r, c) {
  return b.cells.every(([dr, dc]) => {
    const rr = r + dr, cc = c + dc;
    return rr >= 0 && rr < N && cc >= 0 && cc < N && grid[rr][cc] === 0;
  });
}

function hasAnyMove(b) {
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++)
      if (canPlace(b, r, c)) return true;
  return false;
}

function placeBlock(b, r, c) {
  b.cells.forEach(([dr, dc]) => { grid[r + dr][c + dc] = b.color; });
}

// Đánh dấu trước, xóa sau, để ô giao giữa hàng và cột chỉ tính 1 lần
function clearLines() {
  const mark = Array.from({ length: N }, () => Array(N).fill(false));
  let lines = 0;
  for (let r = 0; r < N; r++) {
    if (grid[r].every(v => v !== 0)) {
      lines++;
      for (let c = 0; c < N; c++) mark[r][c] = true;
    }
  }
  for (let c = 0; c < N; c++) {
    if (grid.every(row => row[c] !== 0)) {
      lines++;
      for (let r = 0; r < N; r++) mark[r][c] = true;
    }
  }
  const gained = Array(INGREDIENTS.length).fill(0), cleared = [];
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++)
      if (mark[r][c]) { gained[grid[r][c]]++; cleared.push([r, c, grid[r][c]]); grid[r][c] = 0; }
  return { lines, gained, cleared };
}

// ----- Xem trước và đặt khối -----
function cellColor(r, c) {
  const v = grid[r][c];
  return v ? INGREDIENTS[v].color : "";
}

function showPreview(r, c) {
  clearPreview();
  if (collectOver || !block) return;
  const cls = canPlace(block, r, c) ? "ok" : "bad";
  block.cells.forEach(([dr, dc]) => {
    const rr = r + dr, cc = c + dc;
    if (rr >= N || cc >= N) return;
    const el = cellEls[rr * N + cc];
    el.classList.add(cls);
    if (grid[rr][cc] === 0) {
      el.style.background = INGREDIENTS[block.color].color;
      el.classList.add("ghost");
    }
  });
}

function clearPreview() {
  cellEls.forEach((el, i) => {
    if (el.classList.contains("ghost")) {
      el.style.background = cellColor(Math.floor(i / N), i % N);
    }
    el.classList.remove("ok", "bad", "ghost");
  });
}

function onCellClick(r, c) {
  if (collectOver) return;
  if (!canPlace(block, r, c)) { collectMsgEl.textContent = "Không đặt được ở đây."; sfx("bad"); return; }

  placeBlock(block, r, c);
  sfx("place");
  blocksLeft--;

  let msg = "";
  const { lines, gained, cleared } = clearLines();
  if (lines > 0) {
    sfx("clear", lines);
    const parts = [];
    gained.forEach((n, i) => {
      if (n > 0) { state.stock[i] += n; parts.push(`${INGREDIENTS[i].name} +${n}`); }
    });
    msg = `Phá ${lines} hàng/cột! ${parts.join(", ")}`;
    saveState();
  }

  if (blocksLeft === 0) {
    collectOver = true;
    block = null;
    msg += "Hết khối rồi! Bán hàng thôi.";
  } else {
    block = randomBlock();
    if (!hasAnyMove(block)) {
      collectOver = true;
      msg += "Hết chỗ đặt rồi! Bán hàng thôi.";
    }
  }
  collectMsgEl.textContent = msg.trim();
  finishCollectBtn.classList.toggle("attention", collectOver);
  renderCollect();
  burst(cleared);
  if (!collectOver) showPreview(r, c);
}

function renderCollect() {
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++)
      cellEls[r * N + c].style.background = cellColor(r, c);

  blockEl.innerHTML = "";
  if (block) {
    const maxR = Math.max(...block.cells.map(p => p[0]));
    const maxC = Math.max(...block.cells.map(p => p[1]));
    blockEl.style.gridTemplateColumns = `repeat(${maxC + 1}, 26px)`;
    for (let r = 0; r <= maxR; r++)
      for (let c = 0; c <= maxC; c++) {
        const el = document.createElement("div");
        const has = block.cells.some(p => p[0] === r && p[1] === c);
        el.className = "cell" + (has ? "" : " blank");
        if (has) el.style.background = INGREDIENTS[block.color].color;
        blockEl.appendChild(el);
      }
  }

  blocksLeftEl.textContent = blocksLeft;
  stockEl.innerHTML = "";
  for (const i of unlockedFlavors()) {
    const li = document.createElement("li");
    li.innerHTML = `${iconHTML(INGREDIENTS[i], INGREDIENTS[i].color)}${INGREDIENTS[i].name}: <b>${state.stock[i]}</b>`;
    stockEl.appendChild(li);
  }
}

// Hiệu ứng nổ: các ô bị phá thu nhỏ và mờ dần (xem @keyframes burst trong style.css)
function burst(cleared) {
  cleared.forEach(([r, c, v]) => {
    const el = cellEls[r * N + c];
    el.style.background = INGREDIENTS[v].color;
    el.classList.add("burst");
    setTimeout(() => { el.classList.remove("burst"); el.style.background = cellColor(r, c); }, 450);
  });
}