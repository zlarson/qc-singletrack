---
name: add-event
description: Add a race or event to the QC Bike Trails Events page (src/assets/events). Use when the user shares an event link (BikeReg, Facebook, a club site), a flyer or screenshot, or asks to add, update or remove an event.
---

# Add an event

Events are static files in the Angular app, not in Azure: a poster image plus an entry in
`src/QCSingleTrack.Angular/trail-status-app/src/assets/events/events.json`. Pushing to `main` deploys them.

## 1. Collect the details

| Field | Required | Notes |
|---|---|---|
| Poster image | Yes | A flyer, logo or banner. Any shape works. |
| Title | Yes | Leave the year out; the date shows it ("Frozen Fat Fondo Fest", not "... 2027"). |
| Date | Yes | Race day. |
| Start time | No | Omit it if the source doesn't give one; the page then shows the date only. |
| Trail | Yes | Which of our trails it's on. |
| Register link | No | Leave it null until registration opens; the Register button stays hidden. |
| Description | No | A few short paragraphs. |

Where to get them:
- **A web page** (BikeReg, club site): BikeReg blocks automated fetches (403), so open it in the built-in
  browser and read the page there. The start time is in the category table; the address is under Location.
- **A screenshot or flyer**: read the details off the image. Ask the user for anything missing that's required.
- **Trail**: match the address or park name to a trail. Get IDs, names and coordinates from the live API
  (`apiUrl` and `apiKey` in `src/environments/environment.ts`, header `X-Api-Key`). If the address is given,
  pick the trail nearest it and say how close it is. Never guess between two plausible trails; ask.

Tell the user what you filled in and what you wrote or reworded yourself (the description especially).

## 2. Save the poster in the repo

Always store a copy in `src/assets/events/`; never hotlink someone else's server.
- Name it `<id>.jpg` (the same slug as the event's `id`).
- Save as JPEG (quality ~88), at most ~1200px wide; aim for under ~150 KB. On Windows, PowerShell's
  `System.Drawing` can crop, resize and re-encode.
- From a screenshot: crop to the artwork only (no app chrome, profile icons or borders), then view the result
  to check the edges.
- From a web page that blocks downloads: fetch the image inside the page in the built-in browser
  (`fetch` → base64 → decode and write locally). Downloading a file needs the user's OK first.

## 3. Add the entry

```json
{
  "id": "great-scott-dirt-fest-2027",
  "title": "Great Scott Dirt Fest",
  "date": "2027-06-19",
  "poster": "great-scott-dirt-fest-2027.jpg",
  "registerUrl": null,
  "trailId": 3,
  "description": "First paragraph.\n\nSecond paragraph."
}
```

- `id`: lowercase slug of the title plus the year. It's the shareable link (`/events/<id>`), so never change it.
- `date`: `YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` (24-hour local time) when there's a start time.
- `trailId`: the trail's ID from the API (the number in `/trails/<id>`).
- `description`: plain text; a blank line (`\n\n`) starts a new paragraph.
- Keep the array sorted by date. Old events can stay: a race drops off the site two days after race day.

The model is `RaceEvent` in `src/app/models/race-event.model.ts`.

## 4. Check, then ship

1. Run the app (`preview_start` with `trail-status-app`) and look at `/events` and `/events/<id>` at phone
   width: the poster loads, the trail and its status show, the date and time read right.
2. `npx ng test --watch=false` and `npm run build` from the Angular app folder.
3. Commit and push to `main` only when the user says to. The site deploy takes about 2 minutes, then the event
   is live at `https://qcbiketrails.com/events/<id>`.

## Updating or removing

- **Registration opens**: set `registerUrl` and push.
- **Date or details change**: edit the entry; keep the same `id`.
- **Cancelled**: remove the entry and its poster (its link then shows "isn't on the calendar anymore").
