# Saigon skyline

[Preview the skyline in Vietnam time](https://nhanlt2007.github.io/nhanlt2007/#saigon)

The GitHub profile plays a 12-second loop. The [Saigon skyline workflow](https://github.com/nhanlt2007/nhanlt2007/actions/workflows/sky.yml) selects a GIF from `docs/sky` for the current time and season. Each scene has its own URL to avoid stale images. The workflow checks two minutes after scheduled transitions and at minutes 13, 33 and 53 each hour. The directory workflow also refreshes both sections twice daily. Scheduled runs can be delayed or skipped. Reload an open profile to see changes or run the workflow manually.

## Project directory

The workflow fetches all pages of public repositories owned by this account. The profile repository contributes two separate labs. Each new repository gets an entry, a link and an icon automatically. The portfolio fetches fresh data on page load and keeps a snapshot for periods when GitHub limits requests.

[Choose featured projects](https://nhanlt2007.github.io/nhanlt2007/projects.html?v=en1#choose) to set a local order or share it with a link. To publish the order, copy the list into [pins.json](../docs/pins.json) on `main`. Repositories tagged `featured` follow the explicit pins. The remaining repositories appear in order of most recent push.

The README and portfolio use [the same rules](../docs/directory.mjs). Actions writes SVG icons to `docs/icons` and the browser renders them from the same templates.

- Add the `profile-hidden` topic to omit a project from the directory. The repository remains public.
- Set an icon with `profile-vision`, `profile-finance`, `profile-agents`, `profile-search`, `profile-ml`, `profile-data`, `profile-math` or `profile-systems`. Otherwise the theme comes from [collection.json](../docs/collection.json) or the repository metadata.
- Use the collection file to override titles, summaries, descriptions, links or themes. Give new projects an English repository description. If the directory detects Vietnamese characters, it uses the category and language for the caption and keeps the description searchable.
- Unclassified projects get a bar chart icon and a skyline cover. Renamed or newly private repositories lose their old entries after a successful sync. Keep secrets out of public metadata.

The navigation strip and arrows cover every project matching the active search and filters. For a local preview, set `preview` to a filename in `docs/showcase`. Reduced motion uses a static cover. Missing animated covers fall back to the project artwork.

## Interactive skyline

The 3D lab uses `Asia/Ho_Chi_Minh` to position the sun, moon and reflections each minute. Drag the time slider to preview a scene. **Live time** restores the current time and season. Animation pauses off screen and respects reduced motion preferences.

| Local start | Scene |
|---|---|
| 05:00 | Dawn |
| 07:00 | Morning |
| 10:00 | Midday |
| 15:00 | Afternoon |
| 17:00 | Sunset |
| 19:00 | Night |

Snow, a snowman and a Christmas tree appear December 20–30. Fireworks run from December 31 through January 2 and on September 2. The cat and dolphin appear year-round.

## Rebuild all 18 scenes

Run these commands from the repository root with Node.js 22 or newer. Canvas and GIFs share a calendar and renderer. Regenerate the GIFs after changing the artwork.

```sh
npm install --no-save --no-package-lock sharp@0.35.5
node skyline/render.mjs
node --test skyline/*.test.mjs
```
