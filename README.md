# BondBloom Keepsake Application

## Overview
BondBloom is a premium, single‑page web app that lets you create a personalized digital keepsake for a loved one.  It combines:
- **Heartful Words** – procedurally generated love letters.
- **Memory Lane** – upload a photo and frame it with elegant styles.
- **3D Bouquet Studio** – design a custom flower bouquet using Three.js.
- **Voice Message** – record a voice memo and apply sweet, deep, or echo filters.
- **Sealed Card** – assemble everything into a 3‑D envelope that opens with a click and launches a fireworks celebration.


## Features
- Glass‑morphism UI with vibrant gradients.
- Real‑time quote generation with style presets (deep, poetic, cheesy, gratitude).
- Photo frame selector, filters, scaling & rotation controls.
- 3‑D bouquet builder with colour picker and vase styles.
- Voice recording with filters and playback.
- Card preview, seal & send workflow, fireworks celebration.
- **Download** the finished keepsake as a PDF (via `jsPDF`).
- **Share via WhatsApp** – generated card image can be shared using the WhatsApp URL scheme.

## Getting Started
1. **Prerequisites** – A modern browser (Chrome, Edge, Firefox) with JavaScript enabled.
2. **Run locally** – Open `index.html` in the browser (no server required).
3. **Create your magic**:
   - Enter the recipient’s name and relationship on the welcome screen.
   - Click **Create Magic**.
   - Generate a quote, upload a photo, design a bouquet, record a voice note, then seal the card.
   - Celebrate!

## Sharing the Keepsake
The **Download** button saves the card as a PDF.  The **WhatsApp** button (added in the UI) captures the card view using `html2canvas`, converts it to a data‑URL and opens the WhatsApp share dialog:
```js
window.open(`https://api.whatsapp.com/send?text=Check+out+my+keepsake&media=${imageDataUrl}`);
```
This works on mobile browsers and the WhatsApp Web interface.

## Development
- All source files are under the `js/` folder.
- Styles are in `style.css`.
- The main coordination script is `script.js`.
- To modify or extend functionality, edit the respective module and rebuild the page.

## Credits
Created by the BondBloom team – vibrant UI, three‑js, and audio processing.

---
*Enjoy creating beautiful memories!*
