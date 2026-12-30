# Hacker Hunt

A small browser game: drop cars on hackers before they breach your data. The cows are always safe.

Inspired by [Road trip](https://screen.toys/roadtrip/), a screen toy by Gavin Shapiro.

**[Play it here](https://peterlingin.github.io/console/HackerHunt/index.html)**

## Install on Android

Open the game in Chrome, tap the ⋮ menu, then choose **Install app** or **Add to Home screen**. After the first visit it also works offline.

## How to play

Press **Start hunt**, then click, tap or hold on the field to drop cars. The space bar drops a car on a random hacker.

- A round lasts 60 seconds.
- Flatten 15 hackers within 20 seconds to add 20 seconds, up to three times per round (2 minutes in total).
- The breach bar fills while hackers are active. Each hacker you flatten lowers it. At 100% the game ends.
- You hold up to 10 cars, and they refill at two per second.
- Quick successive hits build a combo, up to x5.

| Hacker | Points | Behaviour |
|---|---|---|
| Dark hoodie | 1 | Wanders around |
| Red | 2 | Fast, tries to dodge |
| Purple | 3 | Big, needs two cars |
| Gold | 10 | Rare, fast, soon disappears |

Your best score is saved in your browser.

## Run it

There is no build step and no dependencies. Open `index.html` in a browser.

## Files

- `index.html`: page structure
- `style.css`: layout and colours
- `game.js`: game logic, drawing and sound
- `hacker_hunt_arcade_bounce.gif`: animated title
- `manifest.webmanifest`, `icon-192.png`, `icon-512.png`: app name and icons for installation
- `sw.js`: offline support

## License

Released under the [MIT License](LICENSE).
