# Templateify ⚡

> **AI-Powered Visual Website Builder** — Build, customize, and export modern websites using natural language commands and a drag-and-drop interface.

🔗 **Live Demo**: [lovely-raindrop-69c570.netlify.app](https://lovely-raindrop-69c570.netlify.app/)

---

## ✨ Features

### 🖱️ Visual Editor
Drag-and-drop sections, edit text and images in real-time, and customize styles — no code required.

### 🤖 AI-Powered Commands
Transform your website using plain English. Examples:
- *"Make the header dark blue"*
- *"Generate a fintech landing page copy"*
- *"Add a testimonials section with 3 cards"*

### 🔑 Zero-Config AI Assistant
- **Auto-Detection** — Supports both **OpenAI** and **Google Gemini** API keys
- **Native Gemini Support** — Optimized for Gemini to ensure high reliability and zero CORS issues
- **Provider Badges** — Real-time feedback showing which AI provider is active

### 🔄 Bi-directional Sync
Every change in the editor reflects instantly in the live canvas.

### 📦 Full Export
Export your finished website as a clean, ready-to-deploy **HTML/CSS package**.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) installed on your machine

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/AsishPadhiOfficial/Templateify.git

# 2. Navigate into the project
cd Templateify

# 3. Install dependencies
npm install

# 4. Start the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) (or the port shown in your terminal) to view it in the browser.

---

## 🤖 Using the AI Assistant

1. Open the **AI** tab in the right panel
2. Paste your API key:
   - **OpenAI** key starts with `sk-`
   - **Google Gemini** key starts with `AIzaSy`
3. A badge will confirm your provider (e.g., `GOOGLE GEMINI DETECTED`)
4. Type your command in the textarea and click **Generate Draft**
5. Review the preview, then click **Apply Draft** to finalize

---

## 🗂️ Project Structure

```
Templateify/
├── src/
│   ├── components/       # UI components (editor, canvas, panels)
│   ├── assets/           # Static assets
│   └── main.jsx          # App entry point
├── public/
├── index.html
├── package.json
└── vite.config.js
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite |
| Styling | CSS / Tailwind |
| AI Providers | OpenAI API, Google Gemini API |
| Deployment | Netlify |

---

## 📄 License

This project is licensed under the **MIT License** — free to use, modify, and distribute.

---

## 🙌 Author

Built by [Asish Padhi](https://github.com/AsishPadhiOfficial)

> If you found this useful, consider giving it a ⭐ on GitHub!
This project is licensed under the MIT License.
