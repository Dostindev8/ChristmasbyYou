const tokens = {
  night: "#0B1A3A",
  surface: "#12234F",
  gold: "#F2C14E",
  ribbon: "#C8102E",
  pine: "#1F6B3A",
  lcsBlue: "#2F5BEA",
  lcsGreen: "#22A559",
  snow: "#F5F8FF",
  cream: "#FBF3E4",
  muted: "#A9B6D6",
  ink: "#0E1630",
  onNight: "#EAF0FF",
  white: "#FFFFFF",
};

function lin(c) {
  const n = c / 255;
  return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
}

function lum(hex) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function ratio(a, b) {
  const L1 = lum(a);
  const L2 = lum(b);
  const hi = Math.max(L1, L2);
  const lo = Math.min(L1, L2);
  return (hi + 0.05) / (lo + 0.05);
}

const pairs = [
  ["onNight on night", tokens.onNight, tokens.night],
  ["snow on surface", tokens.snow, tokens.surface],
  ["gold on night", tokens.gold, tokens.night],
  ["white on ribbon", tokens.white, tokens.ribbon],
  ["white on pine", tokens.white, tokens.pine],
  ["white on lcs-blue", tokens.white, tokens.lcsBlue],
  ["lcs-green on night", tokens.lcsGreen, tokens.night],
  ["ink on snow", tokens.ink, tokens.snow],
  ["ink on cream", tokens.ink, tokens.cream],
  ["muted on night", tokens.muted, tokens.night],
  ["ink on gold", tokens.ink, tokens.gold],
];

let fail = 0;
for (const [name, fg, bg] of pairs) {
  const r = ratio(fg, bg);
  const aa = r >= 4.5;
  const aaa = r >= 7;
  const grade = aaa ? "AAA" : aa ? "AA" : "FAIL";
  if (!aa) fail += 1;
  console.log(`${name}: ${r.toFixed(2)}:1 · ${grade}`);
}
if (fail) {
  console.error(`contrast failures: ${fail}`);
  process.exit(1);
}
console.log("all pairs pass WCAG AA");
