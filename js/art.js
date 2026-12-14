// ===== Đồ họa vẽ bằng SVG: ly kem hoạt hình, topping, khách hàng =====
function toppingSVG(t, ty) {
  if (t === 1) return [[26,2,"#e8506e"],[35,-3,"#4aa3df"],[44,4,"#f5d142"],[52,0,"#6cc24a"]]
    .map(([x, dy, c]) => `<rect x="${x}" y="${ty + dy}" width="4" height="10" rx="2" fill="${c}" transform="rotate(25 ${x} ${ty + dy})"/>`).join("");
  if (t === 2) return `<path d="M40 ${ty - 8} q6 -10 12 -12" stroke="#4a7a2a" stroke-width="2" fill="none"/><circle cx="40" cy="${ty - 1}" r="8" fill="#c8102e"/><circle cx="37" cy="${ty - 4}" r="2" fill="#fff" opacity=".6"/>`;
  if (t === 3) return [[30,8,"#f4d184"],[42,3,"#ffe3a2"],[53,9,"#e9bd68"]]
    .map(([x, dy, color]) => `<g><ellipse cx="${x}" cy="${ty + dy}" rx="6" ry="3.5" fill="${color}" stroke="#654321" stroke-width="1.3"/><path d="M${x - 3} ${ty + dy - 1}q2-2 4-1" fill="none" stroke="#fff4cf" stroke-width="1" stroke-linecap="round"/></g>`).join("");
  if (t === 4) return `<g fill="#292321" stroke="#171514" stroke-width="1"><circle cx="35" cy="${ty}" r="6"/><circle cx="47" cy="${ty - 4}" r="6"/></g><g fill="#f3eadc"><circle cx="35" cy="${ty}" r="2"/><circle cx="47" cy="${ty - 4}" r="2"/></g>`;
  if (t === 5) return `<g transform="rotate(-18 42 ${ty})"><rect x="37" y="${ty - 8}" width="12" height="19" rx="2" fill="#d9a45f" stroke="#9e6d36" stroke-width="1.5"/><path d="M41 ${ty - 7}v17m4-17v17m-7-12h10m-10 5h10" stroke="#f4d49b" stroke-width="1"/></g>`;
  if (t === 6) return `<g fill="none" stroke="#fffdf5" stroke-width="3" stroke-linecap="round"><path d="M32 ${ty + 3}q5-10 10-1t10-2"/><path d="M36 ${ty + 8}q5-8 9 0t9-1"/></g>`;
  return "";
}

// scoops: mảng vị kem (từ dưới lên), topping: 0 = không có
function coneSVG(scoops, topping) {
  const n = Math.max(scoops.length, 1), h = 84 + n * 28;
  let s = `<svg class="cone" viewBox="0 0 80 ${h}" width="72" aria-hidden="true">`;
  s += `<polygon points="18,${h - 60} 62,${h - 60} 40,${h - 4}" fill="#e0a85a" stroke="#b8793a" stroke-width="2"/>`;
  scoops.forEach((f, i) => {
    const y = h - 62 - i * 28;
    s += `<circle cx="40" cy="${y}" r="24" fill="${INGREDIENTS[f].color}" stroke="rgba(0,0,0,.2)" stroke-width="2"/>`;
    s += `<ellipse cx="31" cy="${y - 9}" rx="7" ry="4" fill="#fff" opacity=".45"/>`;
  });
  if (topping && scoops.length) s += toppingSVG(topping, h - 62 - (scoops.length - 1) * 28 - 24);
  return s + "</svg>";
}

function iconHTML(item, color) { // ảnh riêng nếu có, không thì chấm màu
  return item.img ? `<img class="icon" src="${item.img}" alt="">` : `<span class="dot" style="background:${color || "#ccc"}"></span>`;
}

function toppingIconHTML(t) {
  let art = "";
  if (t === 1) art = `<g stroke-linecap="round" stroke-width="3"><path d="M6 9l4-3M17 7l4 4M25 14l4-3M8 23l4 3M20 22l4 4" stroke="#e8506e"/><path d="M13 16l3-4M25 27l3-4" stroke="#f2c744"/></g>`;
  else if (t === 2) art = `<path d="M15 12q-1-8 5-9M19 11q2-7 8-7" fill="none" stroke="#4a7a2a" stroke-width="2.5"/><circle cx="13" cy="19" r="7" fill="#c8102e"/><circle cx="23" cy="18" r="7" fill="#e3263f"/><circle cx="11" cy="17" r="2" fill="#fff" opacity=".7"/>`;
  else if (t === 3) art = `<g fill="#f4d184" stroke="#654321" stroke-width="1.2"><ellipse cx="9" cy="11" rx="5" ry="3.5" transform="rotate(-25 9 11)"/><ellipse cx="21" cy="9" rx="5" ry="3.5" transform="rotate(22 21 9)"/><ellipse cx="15" cy="21" rx="5" ry="3.5" transform="rotate(-12 15 21)"/><ellipse cx="26" cy="24" rx="4" ry="3" transform="rotate(28 26 24)"/></g><g fill="none" stroke="#fff4cf" stroke-width="1.2" stroke-linecap="round"><path d="M6 10l3-1M19 8l3 1M13 20l3-1M24 23l2 1"/></g>`;
  else if (t === 4) art = `<g><circle cx="11" cy="16" r="9" fill="#292321"/><circle cx="23" cy="16" r="9" fill="#292321"/><path d="M8 12h6m-7 7h8m6-7h6m-7 7h8" stroke="#5d514a" stroke-width="1.5"/><path d="M11 13v6m12-6v6" stroke="#f3eadc" stroke-width="2.5"/></g>`;
  else if (t === 5) art = `<g transform="rotate(-18 16 16)"><rect x="9" y="3" width="14" height="26" rx="2" fill="#d9a45f" stroke="#9e6d36" stroke-width="2"/><path d="M14 5v22m5-22v22M11 10h10m-10 7h10m-10 7h10" stroke="#f4d49b" stroke-width="1.5"/></g>`;
  else if (t === 6) art = `<g fill="none" stroke="#fffdf5" stroke-width="3" stroke-linecap="round"><path d="M6 9q6 8 11 0t11 0"/><path d="M5 16q6 8 12 0t12 0"/><path d="M7 23q5 7 11 0t9 0"/></g>`;
  return `<svg class="topping-icon" viewBox="0 0 32 32" aria-hidden="true">${art}</svg>`;
}

function faceHTML(i) {
  return CUSTOMER_IMAGES.length ? `<img class="face-img" src="${CUSTOMER_IMAGES[i]}" alt="Khách">` : `<span class="face-emoji">${CUSTOMER_FACES[i]}</span>`;
}
const faceCount = () => CUSTOMER_IMAGES.length || CUSTOMER_FACES.length;