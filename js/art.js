// ===== Đồ họa vẽ bằng SVG: ly kem hoạt hình, topping, khách hàng =====
function toppingSVG(t, ty) {
  if (t === 1) return [[26,2,"#e8506e"],[35,-3,"#4aa3df"],[44,4,"#f5d142"],[52,0,"#6cc24a"]]
    .map(([x, dy, c]) => `<rect x="${x}" y="${ty + dy}" width="4" height="10" rx="2" fill="${c}" transform="rotate(25 ${x} ${ty + dy})"/>`).join("");
  if (t === 2) return `<path d="M40 ${ty - 8} q6 -10 12 -12" stroke="#4a7a2a" stroke-width="2" fill="none"/><circle cx="40" cy="${ty - 1}" r="8" fill="#c8102e"/><circle cx="37" cy="${ty - 4}" r="2" fill="#fff" opacity=".6"/>`;
  if (t === 3) return [[30,8],[42,3],[53,9]].map(([x, dy]) => `<ellipse cx="${x}" cy="${ty + dy}" rx="6" ry="3.5" fill="#8a5a2b"/>`).join("");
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

function faceHTML(i) {
  return CUSTOMER_IMAGES.length ? `<img class="face-img" src="${CUSTOMER_IMAGES[i]}" alt="Khách">` : `<span class="face-emoji">${CUSTOMER_FACES[i]}</span>`;
}
const faceCount = () => CUSTOMER_IMAGES.length || CUSTOMER_FACES.length;