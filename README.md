# Shubh Vivaah — Interactive Wedding Invitation

A zero-build, mobile-first interactive Indian wedding invitation built with vanilla HTML, CSS, and JavaScript. Designed in an ivory, deep wine (`#6e1f2f`), and champagne gold (`#c3a05c`) aesthetic with 3D interactions, live countdown, and WhatsApp RSVP integration.

## Features

- **3D Wine-Velvet Book Cover**: Tap-to-open animated cover with gold corner borders and Ganesh ji emblem.
- **Hero Reveal**: Letter-by-letter blur-in couple name reveal, parallax floral corner accents, and falling rose petals.
- **Interactive Save the Date Scroll**: Drag-down (or tap) golden scroll unroll with confetti burst, live countdown (`DAYS · HRS · MIN · SEC`), and `.ics` calendar export.
- **3D Carousels**: Touch-swipeable and button/dot-navigable carousels for **Wedding Festivities** and **Our Story**.
- **Grand Reception & Location**: Styled reception card, illustrated venue map, one-click **Get Directions**, and **Copy Address** with toast feedback.
- **RSVP & Ambient Audio**: Interactive RSVP form with WhatsApp deep link, plus a floating music toggle supporting either a custom MP3/OGG track or the built-in Web Audio API ambient chime & tanpura drone.

## Project Structure

```text
.
├── index.html          # Main invitation markup and SVG illustrations
├── css/
│   └── styles.css      # Theme variables, 3D book/scroll/carousel styles, responsive layout
├── js/
│   ├── config.js       # Central configuration (edit this file to customize everything)
│   └── main.js         # Animations, countdown, .ics export, carousels, audio, and RSVP logic
├── .gitignore
└── README.md
```

## Customizing the Invitation

All wedding details live in [`js/config.js`](js/config.js) inside `window.WEDDING_CONFIG`:

1. **Couple & Parents (`couple`, `parents`)**: Update `groom`, `bride`, `title`, `subtitle`, `hashtag`, `groomParents`, `brideParents`, and `inviteLine`.
2. **Wedding Date & Countdown (`wedding`)**: Set `isoDate` (ISO 8601 format with timezone, e.g. `"2027-02-12T19:00:00+05:30"`) to drive both the live countdown and `.ics` calendar download, along with `displayDate`, `shortDate`, and `displayTime`.
3. **Venue & Map (`venue`)**: Update `name`, `city`, `fullAddress`, and `mapsUrl`.
4. **Festivities (`festivities`)**: Add, remove, or edit events (`name`, `subtitle`, `day`, `time`, `venue`, `dressCode`, `swatchHex`, `description`).
5. **Our Story (`story`)**: Customize milestone `year`, `title`, `location`, `caption`, and `sceneType`.
6. **Grand Reception (`reception`)**: Update `date`, `time`, `venue`, and `dressCode`.
7. **RSVP (`rsvp`)**: Set `deadline`, `whatsappNumber` (international format without `+` or spaces, e.g. `"919876543210"`), `email`, `hostNames`, and `messagePrefix`.

## Adding Custom Photos & Music

### Background Music
1. Place your audio file (e.g. `wedding-theme.mp3`) inside an `assets/` folder in the project root.
2. In `js/config.js`, set `audio.src`:
   ```js
   audio: {
     src: "assets/wedding-theme.mp3",
     volume: 0.35,
     fallbackChime: true
   }
   ```
   Leave `src: ""` to use the built-in Web Audio API ambient chime & tanpura drone.

### Custom Photos
- Place your couple portrait or story photos in `assets/` (for example `assets/couple.jpg` or `assets/story-1.jpg`).
- Replace the corresponding inline SVG backdrop in `index.html` (Hero portrait frame) or `.story-card__media` rendering in `js/main.js` with an `<img>` pointing to your `assets/` file.

## Local Preview

Because this is a zero-build static site, any local HTTP server works:

```bash
# Python
python -m http.server 8080

# or Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

## Deployment

### GitHub Pages
1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select `main` and `/ (root)`, and click **Save**.

### Netlify
1. Connect your GitHub repository in Netlify (or drag-and-drop the project folder into Netlify Drop).
2. Leave **Build command** empty and set **Publish directory** to `.` (root).

### Vercel
1. Import the repository in Vercel.
2. Select **Other** as the framework preset, leave **Build Command** empty, and set **Output Directory** to `.` (or deploy via `npx vercel --prod`).
