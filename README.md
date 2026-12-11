# 📖 NovelVerse - Novel Tracker & Multi-Source Reader

A full-featured **Novel Reading Tracker & Immersive Web Novel Reader** built with **HTML5, CSS3, JavaScript (ES6+), and Node.js**.

It seamlessly aggregates and scrapes novel metadata, covers, synopses, and readable chapters from **3 online web novel sources**, and automatically transitions from a reading progress **Tracker** to a full-screen **Reader** whenever chapter reading is available.

---

## ✨ Key Features

### 1. 📊 Dual Mode: Tracker & Immersive Reader
- **Reading Tracker**:
  - Categorize by status: **Currently Reading**, **Plan to Read**, **Completed**, **On Hold**, **Dropped**.
  - Visual progress bar with chapter counts (`Ch. 14 / 3254 (0.4%)`).
  - Quick increment/decrement buttons (`-` / `+`) on cards to quickly log chapters read.
  - Rate novels (1-5 stars) and write personal theories & notes.
  - Relative timestamp tracking (*e.g., "Read 5m ago"*).
  - One-click JSON backup **Export** and **Import**.
- **Immersive Reader Mode** *(Auto switches from Tracker to Reader)*:
  - Clean, distraction-free reading typography with zero ads or popups.
  - **4 Color Themes**: Dark (Midnight OLED), Warm Sepia (Paper tone), Light (Clean white), and Forest Green.
  - **Typography Controls**: Choose between Serif (Lora), Sans-serif (Inter), Merriweather, or Monospace fonts.
  - **Fluid Zoom**: Adjust font size dynamically from 14px to 32px with line spacing and reading width presets.
  - **Keyboard Navigation**:
    - `←` Left Arrow: Previous Chapter
    - `→` Right Arrow: Next Chapter
    - `Esc`: Return to Tracker
  - **Auto-Sync**: Opening or finishing any chapter automatically records your progress and timestamps in your tracker!

### 2. 🌐 Multi-Source Web Scraper Engine
- **NovGo (FreeWebNovel & AllNovel network)**: Access thousands of ongoing fantasy, progression, litRPG, and system web novels (*Shadow Slave, Lord of the Mysteries, etc.*).
- **WuxiaWorld (`wuxiaworld.site`)**: Eastern fantasy, xianxia, martial arts, and cultivation novels with full chapter trees.
- **Classic Literature Library**: Full-text classic masterworks (*Dracula, Frankenstein, Sherlock Holmes, Alice in Wonderland, Pride and Prejudice, etc.*).
- **Anti-Blocking Image Proxy**: Dedicated backend image proxy cache (`/api/proxy-image?url=...`) prevents hotlink blocking and referrer 403 errors on external covers.

---

## 🚀 Quick Start

### Method 1: Using the Desktop Launcher
Double-click the **`start.bat`** file in this folder. It will:
1. Verify Node.js.
2. Launch the server at `http://localhost:3000`.
3. Automatically open your web browser.

### Method 2: From the Terminal
Open PowerShell or Command Prompt in this folder:
```powershell
cd C:\Users\acer\Downloads\files\novelreader
npm start
```
Then visit: **[http://localhost:3000](http://localhost:3000)**

---

## 📁 Project Architecture

```
novelreader/
├── data/
│   └── library.json          # Persistent user library & progress database
├── public/
│   ├── index.html            # Main SPA dashboard, modals, and reader screen
│   ├── styles.css            # Responsive themes, layouts, and typography
│   └── app.js                # State management, tracker sync & reader engine
├── scrapers/
│   ├── index.js              # Unified aggregator & featured showcase
│   ├── novgo.js              # NovGo web novel scraper
│   ├── wuxia.js              # WuxiaWorld scraper & chapter loader
│   └── classic.js            # Classic literature & Gutenberg extractor
├── package.json              # Dependencies (express, cheerio, axios, cors)
├── server.js                 # Express API server & static file host
├── start.bat                 # One-click Windows runner
└── README.md                 # Complete documentation
```

---

## 🛠️ API Reference

- `GET /api/featured`: Returns curated & trending web novels.
- `GET /api/search?q={query}&source={all|novgo|wuxia|classic}`: Multi-source search.
- `GET /api/novel?source={source}&url={url}`: Full novel synopsis, author, and chapter list.
- `GET /api/chapter?source={source}&url={url}`: Extracted chapter paragraphs & navigation links.
- `GET /api/tracker`: Returns tracked library data.
- `POST /api/tracker`: Saves or updates tracked novel progress.
- `POST /api/tracker/remove`: Removes novel from library.
- `GET /api/proxy-image?url={url}`: Secure referrer-bypass cover image proxy.
