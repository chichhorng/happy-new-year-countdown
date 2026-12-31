# Happy New Year 2027 — Midnight Countdown

An interactive, full-screen New Year's Eve countdown web application with physics-based HTML5 Canvas fireworks, aurora night-sky animations, procedural Web Audio sound effects, and a Midnight Celebration mode.

## Features
- **Live Local Midnight Countdown**: Automatically counts down to January 1 at `00:00:00` in your local timezone, with a 24-hour New Year's Eve progress bar.
- **Physics-Based Fireworks Engine (`fireworks.js`)**: Chrysanthemum, willow, ring, double-ring, and starburst fireworks with rocket trails, gravity, drag, and dynamic sky flash.
- **Interactive Sky**: Click or tap anywhere in the sky to launch custom fireworks, or press `Space` for a volley.
- **3 Switchable Themes (`T` key)**: *Midnight Gold*, *Aurora Neon*, and *Rose Champagne*.
- **Procedural Firework Audio (`audio.js`)**: Synthesized launch whooshes, booms, and midnight chimes using the Web Audio API (toggle with the Sound button or `M` key).
- **Preview Midnight Mode**: Test the "Happy New Year 2027!" celebration screen, confetti, and grand finale fireworks anytime.
- **Custom Wish**: Personalize the New Year message displayed on both the countdown and celebration screens.

## How to Run
Open `index.html` directly in any modern browser, or serve the folder locally:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.
