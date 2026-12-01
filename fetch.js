// fetch.js — gets fresh data and writes data.json.
// Run it with: node fetch.js
//
// Whatever topic you pick, keep data.json in this shape so the page and the card can draw it:
// { title, unit, fetchedAt, source: { name, url, credit }, items: [ { label, value }, ... ] }
//
// If anything looks wrong, this script stops with an error and leaves the old data.json alone,
// so a bad fetch never reaches the live page.

const fs = require("fs");

// The default topic: this week's daily highs for one city, from Open-Meteo (no key needed).
const CITY = "Berkeley";
const LATITUDE = 37.87;
const LONGITUDE = -122.26;

const URL =
  "https://api.open-meteo.com/v1/forecast" +
  `?latitude=${LATITUDE}&longitude=${LONGITUDE}` +
  "&daily=temperature_2m_max&temperature_unit=fahrenheit&timezone=auto&forecast_days=7";

function fail(message) {
  console.error("fetch.js: " + message + " (data.json was not changed)");
  process.exit(1);
}

async function main() {
  const response = await fetch(URL, { headers: { "User-Agent": "live-dashboard-starter" } });
  if (!response.ok) fail(`the API answered ${response.status}`);
  const body = await response.json();

  const days = body?.daily?.time;
  const highs = body?.daily?.temperature_2m_max;
  if (!Array.isArray(days) || !Array.isArray(highs) || days.length < 5 || days.length !== highs.length) {
    fail("the response did not include a week of daily highs");
  }

  if (highs.some((v) => typeof v !== "number" || !Number.isFinite(v))) {
    fail("a temperature was missing");
  }

  const items = days.map((day, i) => ({
    label: new Date(day + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" }),
    value: Math.round(highs[i]),
  }));
  if (items.some((d) => d.value < -80 || d.value > 140)) {
    fail("a temperature was out of range");
  }

  const data = {
    title: `This week’s highs in ${CITY}`,
    unit: "°F",
    fetchedAt: new Date().toISOString(),
    source: { name: "Open-Meteo", url: "https://open-meteo.com/", credit: "Weather data by Open-Meteo.com" },
    items,
  };
  fs.writeFileSync("data.json", JSON.stringify(data, null, 2) + "\n");
  console.log(`fetch.js: wrote ${items.length} items to data.json`);
}

main().catch((err) => fail(err.message));
