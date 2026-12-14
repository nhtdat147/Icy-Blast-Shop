// ===== Âm thanh tạo bằng code (không cần file). Trình duyệt chỉ phát sau khi bạn bấm chuột lần đầu =====
let audioCtx = null, muted = false;

function tone(freq, dur, type = "sine", delay = 0, vol = 0.15) {
  if (muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + delay, o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(t); o.stop(t + dur);
  } catch (e) {}
}

function sfx(name, n = 1) {
  if (name === "place") tone(320, 0.08, "triangle");
  else if (name === "bad") tone(120, 0.15, "sawtooth");
  else if (name === "clear") for (let i = 0; i < 3 + Math.min(n, 3); i++) tone(500 + i * 120, 0.12, "triangle", i * 0.07);
  else if (name === "ok") { tone(660, 0.12, "sine"); tone(880, 0.2, "sine", 0.1); }
  else if (name === "wrong") { tone(200, 0.2, "square", 0, 0.1); tone(150, 0.25, "square", 0.15, 0.1); }
  else if (name === "buy") [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.15, "triangle", i * 0.09));
}