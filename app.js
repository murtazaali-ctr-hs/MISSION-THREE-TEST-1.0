// app.js — reads data.json and draws the page. You shouldn't need to change this to switch topics.

function barChart(items, unit) {
  const width = 640, height = 280, top = 24, bottom = 30;
  const max = Math.max(...items.map((d) => d.value), 0) || 1;
  const min = Math.min(...items.map((d) => d.value), 0);
  const range = max - min || 1;
  const slot = width / items.length;
  const bars = items.map((d, i) => {
    const h = ((d.value - min) / range) * (height - top - bottom);
    const x = i * slot + slot * 0.15;
    const y = height - bottom - h;
    const w = slot * 0.7;
    return `<rect class="bar" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"></rect>
      <text x="${x + w / 2}" y="${y - 6}" text-anchor="middle">${d.value}${unit || ""}</text>
      <text x="${x + w / 2}" y="${height - 10}" text-anchor="middle">${escapeText(d.label)}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true">${bars.join("")}</svg>`;
}

function escapeText(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

fetch("data.json", { cache: "no-store" })
  .then((r) => r.json())
  .then((data) => {
    document.getElementById("title").textContent = data.title;
    document.title = data.title;
    const when = new Date(data.fetchedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
    document.getElementById("stamp").textContent = `Last updated by my bot: ${when}`;
    const chart = document.getElementById("chart");
    chart.innerHTML = barChart(data.items, data.unit);
    chart.setAttribute("aria-label", data.items.map((d) => `${d.label} ${d.value}${data.unit || ""}`).join(", "));
    const credit = document.getElementById("credit");
    const link = document.createElement("a");
    link.href = data.source.url;
    link.textContent = data.source.credit;
    credit.append(link);
  })
  .catch(() => {
    document.getElementById("title").textContent = "Couldn’t load data.json";
  });
