# Live dashboard starter

This is the starter template for the Handshake Learn mission **Build a Live Dashboard That Updates Itself**. In the mission, you switch this dashboard to a topic you care about, then write a GitHub Actions workflow with Copilot Chat that fetches fresh data every week and republishes the site. You check that the bot runs when you meant and fails safely before you trust it.

To start, click **Use this template** › **Create a new repository**, and follow the mission's Build page.

[**Live demo of the starter**](https://murtazaali-ctr-hs.github.io/dashboard-starter/)

## What's in here

A one-page dashboard that reads `data.json` and draws a bar chart, plus a social card image that redraws on every deploy. It starts with a week of sample weather for one city. It's plain HTML, CSS and JavaScript, published with GitHub Pages through GitHub Actions.

## Set up Pages first

In **Settings › Pages**, set **Source** to **GitHub Actions**. Then run **Deploy site** from the **Actions** tab.

## How it fits together

| File | What it does |
|---|---|
| `data.json` | The data the page and card draw. Starts with sample weather. |
| `fetch.js` | Gets fresh data and rewrites `data.json`. Stops with an error and leaves the old file alone if the data looks wrong. |
| `app.js` | Draws the page from `data.json`. You shouldn't need to change it. |
| `card.js` | Draws the social card from `data.json`. |
| `.github/workflows/deploy.yml` | Builds the site and publishes it to Pages. Other workflows can call it. |

## The shape of data.json

Keep this shape whatever topic you pick, so the page and card can draw it:

```json
{
  "title": "This week’s highs in Berkeley",
  "unit": "°F",
  "fetchedAt": "2026-11-29T18:00:00.000Z",
  "source": { "name": "Open-Meteo", "url": "https://open-meteo.com/", "credit": "Weather data by Open-Meteo.com" },
  "items": [ { "label": "Sun", "value": 58 } ]
}
```

## Calling the deploy workflow from your own workflow

A commit made by a workflow doesn't trigger a Pages build on its own, so your update workflow should call the deploy workflow as its last job. The calling job needs these permissions:

```yaml
  deploy:
    needs: update
    permissions:
      contents: read
      pages: write
      id-token: write
    uses: ./.github/workflows/deploy.yml
```
