# Peace Pizza

<p align="center">
  <img src="og.png" alt="Peace Pizza — Arabic online party games" width="720">
</p>

### Arabic online party games — play with your friends from the browser

**Live site: [iimhesham.github.io/peace-pizza](https://iimhesham.github.io/peace-pizza/)**

Peace Pizza is a free browser party-games hub in Arabic: open it on any phone or laptop, pick a game, and play alone or with friends in the same room. No install, no ads, no subscription.

The offline games keep working without a connection after the first visit (it's a PWA and installs from the browser). Online rooms use a 4-digit code; Google sign-in is optional and only needed for online rooms and saved results.

---

## Games

### Football — كورة

| Game | What it is | Modes |
| --- | --- | --- |
| **مسيرتي** · Career Sim | Arabic football career sim: you start in an academy at 16 and every decision changes your level, reputation and money until retirement | Offline |
| **كؤوس أوروبا** · Europe XI | Draft a club that won the Champions League, Europa or Conference League, pick a player, build an XI, then play a knockout run | Offline |
| **أنا مين** · Who Am I? | Footballer clues from hardest to easiest — guess who | Online · Offline |
| **الانتقالات** · Transfer Contract | Missing stops from a player's or a manager's career, revealed one at a time | Online · Offline |
| **باسورد** · Password | Password with footballers' names | Offline |

### Games — ألعاب

| Game | What it is | Modes |
| --- | --- | --- |
| **الطاولة** · Backgammon | Backgammon to 31 | Online · Offline · vs computer |
| **Blackjack** | Cards · 21 · Shankalolo | Online · Offline |
| **Ludo** | 2–4 players | Online · Offline · vs computer |
| **سلم وتعبان** · Snakes & Ladders | Any roll can flip the game | Online · Offline · vs computer |
| **إكس أو** · XO | Tic-tac-toe | Online · Offline · vs computer |
| **كونكت فور** · Connect 4 | Connect 4 | Online · Offline · vs computer |
| **سودوكو** · Sudoku | Number puzzle | Online · Offline |
| **خمّن العلم** · Flags | Guess the country from its flag | Online · Offline |

The **cases / investigation** section (القصص والتحقيق) is temporarily closed — you'll find it in the site's «قريباً» (coming soon) tab.

## Playing with friends

1. Open the site on your phone and sign in with Google once (only needed for online rooms).
2. Open any game that has an online mode and pick «أونلاين» (online) — the game opens a room and shows a 4-digit code under «كود الغرفة».
3. Tap the code to share it, or use the **«اعزم صاحبك»** (invite a friend) button — it prepares a WhatsApp message with the code and the link.
4. Anyone with the code types it into **«معاك كود غرفة؟»** (got a room code?) on the home screen and joins straight away.
5. Everyone plays on their own device; the game starts once everyone is in.

## Screenshots

<p align="center">
  <img src="screenshots/home.webp" width="260" alt="Home screen">
  <img src="screenshots/football.webp" width="260" alt="Football section">
  <img src="screenshots/games.webp" width="260" alt="Games section">
  <img src="screenshots/career.webp" width="260" alt="Career Sim — choosing an agent">
</p>

## Tech stack

- **HTML + CSS + vanilla JavaScript** — no framework, no build step.
- **Firebase Realtime Database** for game rooms and **Firebase Authentication** for Google sign-in. The database rules live in [`database.rules.json`](database.rules.json).
- **GitHub Pages** for hosting.
- **PWA**: [`manifest.json`](manifest.json) and a service worker ([`sw.js`](sw.js)) with offline caching, plus iPhone splash screens.
- Google Fonts (Tajawal · Lalezar · Barlow Condensed) and self-hosted fonts in [`fonts/`](fonts).
- Game tests live in `js/*.test.js`.

## Run it locally

```bash
git clone https://github.com/iimhesham/peace-pizza.git
cd peace-pizza
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Serve it from a local server rather than opening the file directly, so the service worker and Firebase work.
