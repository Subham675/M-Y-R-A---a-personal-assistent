# 🤖 Jarvis v3.0 — AI Voice Assistant

An advanced AI-powered voice assistant built with LiveKit, Google Realtime API, and Python. Jarvis can hear you, think, and respond in real-time with support for Hindi and English.

---

## ✨ Features

- 🎙️ **Voice Interaction** — Real-time voice input/output via LiveKit
- 🧠 **Memory System** — Remembers past conversations (Hindi & English)
- 🌐 **Web Search** — Searches the web using DuckDuckGo (no API key needed)
- ☁️ **Weather** — Live weather updates for any city
- 🎵 **Music Control** — Play, pause, and search songs
- 🖥️ **Window Control** — Open, close, and manage apps
- 📂 **File Management** — Open, rename, delete files and folders
- ⌨️ **Keyboard & Mouse Automation** — Type, click, scroll, hotkeys
- 📸 **Screenshot** — Take screenshots on command
- 🌀 **Strange Mode** — Hand gesture mandala using MediaPipe (just for fun)

---

## 🛠️ Tech Stack

- Python 3.11
- LiveKit Agents
- Google Realtime API (Gemini)
- PHPMailer (not used here)
- DuckDuckGo Search
- OpenWeatherMap API
- MediaPipe + OpenCV
- PyAutoGUI / Pynput

---

## 📁 Project Structure

```
Jarvis-v3.0/
│
├── agent.py                  # Main brain — LiveKit agent entry point
├── memory_interceptor.py     # Detects memory keywords and injects context
├── jarvis_google_search.py   # Web search tool
├── jarvis_get_whether.py     # Weather tool
├── jarvis_music_tools.py     # Music control
├── jarvis_window_CTRL.py     # App/window management
├── jarvis_file_open.py       # File open tool
├── jarvis_screenshot.py      # Screenshot tool
├── keyboard_mouse_CTRL.py    # Keyboard and mouse automation
├── strange.py                # Hand gesture mandala (fun project)
├── border.py                 # Particle animation (fun project)
├── start_myra.bat            # Windows batch launcher
├── requirements.txt          # Python dependencies
├── .env.example              # Environment variable template
└── myra-ui/                  # Frontend UI folder
```

---

## ⚙️ Setup

### 1. Clone the repo

```bash
git clone https://github.com/Subham675/Jarvis-v3.0.git
cd Jarvis-v3.0
```

### 2. Create virtual environment

```bash
python -m venv .venv
.venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Copy `.env.example` to `.env` and fill in your API keys:

```bash
copy .env.example .env
```

```env
GOOGLE_API_KEY=your_google_api_key_here
LIVEKIT_URL=your_livekit_url_here
LIVEKIT_API_KEY=your_livekit_api_key_here
LIVEKIT_API_SECRET=your_livekit_api_secret_here
OPENWEATHER_API_KEY=your_openweather_api_key_here
```

### 5. Run Jarvis

```bash
python agent.py console
```

Or use the batch launcher:

```bash
start_myra.bat
```

---

## 🔑 API Keys Required

| Service | Where to get |
|---|---|
| Google Gemini | https://aistudio.google.com |
| LiveKit | https://livekit.io |
| OpenWeatherMap | https://openweathermap.org/api |

---

## 📋 Requirements

- Python 3.11
- Windows 10/11
- Microphone
- Internet connection

---

## ⚠️ Important

- Never share your `.env` file
- `.env` is excluded from GitHub via `.gitignore`
- Use `.env.example` as a template

---

## 👨‍💻 Author

**Subham Karmakar**
- GitHub: [@Subham675](https://github.com/Subham675)
- LinkedIn: [subham-karmakar](https://linkedin.com/in/subham-karmakar-7b7b9937a)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).