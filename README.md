<div align="center">

# Rohit Ghosh — Software Developer & AI Engineer

**Interactive 3D Particle Universe • Data-Driven Portfolio • Recruiter Fit Analyzer**

[![Live Demo](https://img.shields.io/badge/Live-Portfolio-10b981?style=for-the-badge&logo=githubpages&logoColor=white)](https://rohitpvt.github.io/Portfolio/)
[![License: MIT](https://img.shields.io/badge/License-MIT-818cf8?style=for-the-badge)](LICENSE)
[![GitHub Stars](https://img.shields.io/github/stars/Rohitpvt/Portfolio?style=for-the-badge&color=2dd4bf)](https://github.com/Rohitpvt/Portfolio/stargazers)

</div>

---

## Overview

A modern, dark-themed personal portfolio built for **Rohit Ghosh** (MCA @ CHRIST University, Delhi, India). It combines a real-time **Three.js WebGL particle hero** with a **JSON-driven showcase** of 11 projects, 41 verified certifications, full technical stack, academic timeline, work experience, and an interactive **Recruiter Fit Analyzer**.

---

## Key Features

### Interactive 3D Hero (`particles.js`)
- **110K-Particle WebGL Shader:** Built with `Three.js`, `EffectComposer`, `UnrealBloomPass`, chromatic aberration, and simplex-noise fluid motion.
- **4 Morphing Shape Modes:** Switch seamlessly between **Vortex** (default), **Nebula**, **Torus**, and **Lattice**.
- **3 Color Palettes:** **Indigo & Teal** (`#818cf8` → `#2dd4bf`, default), **Pink & Blue** (`#f472b6` → `#60a5fa`), and **Orange & Rose** (`#fb923c` → `#e11d48`).
- **Multi-Modal Interaction:**
  - **Mouse & Touch Hover:** Real-time particle displacement around the cursor.
  - **Webcam Hand-Tracking:** Dual-hand push and pinch gestures powered by **MediaPipe Hands**.
  - **Microphone Reactivity:** Live audio-frequency particle pulse via the Web Audio API.

### Portfolio Sections (`index.html`, `stylr.css`, `script.js`)
- **Projects (`#projects`):** Bento-grid showcase of 11 projects (3 featured + expandable 8-project archive) with `All`, `AI & ML`, and `Web & Mobile` filters, synced from `data/projects.json`.
- **Architecture & Capabilities (`#infrastructure`, `#systems`):** Core engineering principles and service areas.
- **Education Timeline (`#timeline`):** Academic journey from Darbari Lal DAV Model School to BCA (VIPS, Delhi) and MCA (CHRIST University).
- **Technical Proficiency & Stack (`#process`):** Individual skill proficiencies (`Python`, `React`, `JavaScript`, `Node.js`, `MySQL`, `Flutter / Dart`) with animated equalizer bars and all 6 tech stack categories.
- **Certifications (`#certificates`):** All **41 verified certificates** across 8 platforms (Microsoft, Intel AI, HackerRank, Coursera, Corizo, Udemy, Programming Hub, Others) with category filters, synced from `data/certificates.json`.
- **Experience & Contact (`#careers`):** Expandable experience details, direct contact links, Resume PDF download, **Formspree AJAX** contact form, and the **Recruiter Fit Analyzer** modal.

---

## Tech Stack

- **Frontend:** HTML5, Tailwind CSS (CDN), Custom CSS (`stylr.css`), JavaScript (ES6+ Modules)
- **3D & Vision:** Three.js (`0.160.0`), PostProcessing (`UnrealBloomPass`), MediaPipe Hands, Web Audio API
- **Data Layer:** Decoupled JSON (`data/projects.json`, `data/certificates.json`) with `file://` fallback
- **Icons & Fonts:** Iconify, Bricolage Grotesque, Playfair Display, Inter, Geist Mono
- **Deployment:** GitHub Pages + Formspree

---

## Project Structure

```text
Portfolio/
├── index.html          # Main portfolio layout & sections
├── stylr.css           # Custom animations, grain overlay, and font utilities
├── script.js           # Projects, 41 certificates, Formspree form & Recruiter Fit Analyzer
├── particles.js        # Three.js 110K-particle hero, Audio & MediaPipe Hand Tracking
├── assets/
│   └── Rohit_Ghosh_Resume.pdf
├── data/
│   ├── projects.json
│   └── certificates.json
├── images/
│   ├── Certificates/   # 41 certificate images
│   └── ...             # Project mockups & profile assets
├── .gitignore
├── LICENSE
└── README.md
```

---

## Local Development

Because `particles.js` uses ES modules (`<script type="module">`) and `script.js` fetches local JSON files, run a local HTTP server rather than opening via `file://`:

```bash
# Using Node.js
npx serve .

# Or using Python
python -m http.server 8000
```

Then open `http://localhost:3000` (or `http://localhost:8000`) in your browser.

---

## Connect

- **Live Portfolio:** [rohitpvt.github.io/Portfolio](https://rohitpvt.github.io/Portfolio/)
- **GitHub:** [@Rohitpvt](https://github.com/Rohitpvt)
- **LinkedIn:** [Rohit Ghosh](https://www.linkedin.com/in/rohit-ghosh-06112002rg)
- **Email:** [rghosh1312@gmail.com](mailto:rghosh1312@gmail.com)

---

<div align="center">
  <sub>Licensed under the <a href="LICENSE">MIT License</a> • © 2026 Rohit Ghosh</sub>
</div>
