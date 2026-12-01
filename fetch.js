// fetch.js — gets upcoming launch data and writes data.json.
// Run it with: node fetch.js
//
// Keep data.json in this shape so the page and the card can draw it:
// { title, unit, fetchedAt, source: { name, url, credit }, items: [ { label, value }, ... ] }
//
// If anything looks wrong, this script stops with an error and leaves the old data.json alone,
// so a bad fetch never reaches the live page.

const fs = require("fs");

// Launch Library 2 returns upcoming launches without requiring an API key.
const API_URL = "https://ll.thespacedevs.com/2.3.0/launches/upcoming/";
const LAUNCH_LIMIT = 7;

function fail(message) {
  console.error("fetch.js: " + message + " (data.json was not changed)");
  process.exit(1);
}

async function main() {
  const now = new Date();
  const url = new URL(API_URL);
  url.searchParams.set("limit", String(LAUNCH_LIMIT));
  url.searchParams.set("window_start", now.toISOString());

  const response = await fetch(url, { headers: { "User-Agent": "live-dashboard-starter" } });
  if (!response.ok) fail(`the API answered ${response.status}`);
  const body = await response.json();

  const launches = body?.results;
  if (!Array.isArray(launches) || launches.length < 1 || launches.length > LAUNCH_LIMIT) {
    fail("the response did not include upcoming launches");
  }

  const items = launches.map((launch) => {
    const launchDate = new Date(launch?.net);
    const label = launch?.mission?.name || launch?.name;
    if (typeof label !== "string" || !label.trim() || !Number.isFinite(launchDate.getTime())) {
      fail("a launch was missing its name or scheduled date");
    }

    const daysUntilLaunch = Math.ceil((launchDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
    return { label: label.trim(), value: daysUntilLaunch };
  });

  if (items.some((item) => !Number.isFinite(item.value) || item.value < 0 || item.value > 3650)) {
    fail("a launch date was out of range");
  }

  const data = {
    title: "Upcoming rocket launches",
    unit: "days",
    fetchedAt: new Date().toISOString(),
    source: {
      name: "Launch Library 2",
      url: "https://thespacedevs.com/llapi",
      credit: "Launch data by The Space Devs",
    },
    items,
  };
  fs.writeFileSync("data.json", JSON.stringify(data, null, 2) + "\n");
  console.log(`fetch.js: wrote ${items.length} items to data.json`);
}

main().catch((err) => fail(err.message));
