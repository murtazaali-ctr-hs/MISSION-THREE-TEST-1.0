// card.js — turns data.json into card.html (1200×630). The deploy workflow screenshots it as card.png,
// the image that shows when someone shares your link.
// Run it with: node card.js <output folder>

const fs = require("fs");
const path = require("path");

const out = process.argv[2] || ".";
const data = JSON.parse(fs.readFileSync("data.json", "utf8"));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const values = data.items.map((d) => d.value);
const max = Math.max(...values, 0) || 1;
const min = Math.min(...values, 0);
const range = max - min || 1;
const bars = data.items
  .map((d) => {
    const px = Math.round(Math.max(8, ((d.value - min) / range) * 260));
    return `<div class="col"><span class="v">${esc(d.value)}${esc(data.unit || "")}</span><div class="bar" style="height:${px}px"></div><span class="l">${esc(d.label)}</span></div>`;
  })
  .join("");
const when = new Date(data.fetchedAt).toUTCString().replace(/:\d\d GMT$/, " UTC");

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0}
  body{width:1200px;height:630px;background:#1d1b18;color:#f5f3ee;font-family:"DejaVu Sans",system-ui,sans-serif;padding:56px 64px;display:flex;flex-direction:column}
  h1{font-size:52px;line-height:1.1;max-width:1000px}
  .stamp{margin-top:14px;font-size:24px;color:#bdb6a8}
  .chart{flex:1;display:flex;align-items:flex-end;gap:18px;margin-top:28px}
  .col{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center}
  .bar{width:100%;background:#6fb3d2;border-radius:8px 8px 0 0}
  .v{font-size:24px;margin-bottom:8px}
  .l{font-size:22px;margin-top:10px;color:#bdb6a8}
  .credit{margin-top:18px;font-size:18px;color:#8f887b}
</style></head><body>
<h1>${esc(data.title)}</h1>
<p class="stamp">Last updated by my bot: ${esc(when)}</p>
<div class="chart">${bars}</div>
<p class="credit">${esc(data.source.credit)}</p>
</body></html>`;

fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "card.html"), html);
console.log("card.js: wrote " + path.join(out, "card.html"));
