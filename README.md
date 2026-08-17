# ekrypt ⚡ :: Cyber-Minimalist Cryptographic Terminal

> *A trip down memory lane, revamped.*

[![Live Demo](https://img.shields.io/badge/Live_Demo-ekrypt.onrender.com-00ff41?style=for-the-badge&logo=render&logoColor=black)](https://ekrypt.onrender.com)

🔗 **Live Deployment:** [https://ekrypt.onrender.com](https://ekrypt.onrender.com)

## 📖 The Story Behind This Project

This was one of the early projects I built when I was first learning Django. Back then, it started with standard boilerplate, heavy frameworks, and database models that weren't truly necessary for a fast client-focused tool.

I recently dusted off the old codebase, reimagined the whole interface with a futuristic OLED-black Cyber HUD aesthetic, and stripped Django down to a **single-file micro-server** (`app.py`). All the cryptography now runs with sub-millisecond real-time execution directly on the client, backed by a production-ready, Dockerized micro-service. I've now open-sourced it and made it public for anyone who wants a clean, private, and instant crypto terminal.

---

## ✨ Features

- **Cyber HUD Terminal**: OLED deep-black theme, neon green Matrix glow, CRT scanlines, and chiseled HUD panels.
- **Real-Time Stream**: Live encryption, hashing, and encoding as you type.
- **Supported Ciphers & Encoders**:
  - **Hashes**: MD5, SHA-1, SHA-224, SHA-256, SHA-384, SHA-512, SHA3-256, SHA3-512, BLAKE2s, BLAKE2b.
  - **Ciphers**: Caesar, ROT13, Vigenère, Atbash, XOR Cipher, Reverse.
  - **Encoders**: Base64, Hexadecimal, 8-bit Binary, URL percent encoding, Morse code.
- **Micro Django Architecture**: The entire backend lives cleanly in a single, lightweight `app.py` file with WhiteNoise and Gunicorn.
- **Zero Heavy Frameworks**: Pure HTML, custom CSS, and vanilla JS.

---

## 🚀 Local Development (with `uv`)

### 1. Install dependencies & sync environment
```bash
uv sync
```

### 2. Start the development server
```bash
uv run python manage.py runserver
# or directly with python:
uv run python app.py runserver
```

Then open [http://127.0.0.1:8000](http://127.0.0.1:8000).

---

## 🐳 Docker Deployment

### 1. Build the Docker image
```bash
docker build -t ekrypt .
```

### 2. Run container
```bash
docker run -p 8000:8000 ekrypt
```

---

## 🌐 Deploy to Render.com

This project is configured for one-click deployment on **Render.com**:

### Option A: Blueprint (`render.yaml`)
1. Push this repository to GitHub or GitLab.
2. In Render Dashboard, select **New > Blueprint**.
3. Connect your repository — Render reads `render.yaml` and deploys automatically.

### Option B: Manual Docker Web Service
1. In Render Dashboard, click **New > Web Service**.
2. Connect your Git repository.
3. Choose **Docker** runtime.
4. Set Environment Variables:
   - `DEBUG`: `false`
   - `SECRET_KEY`: *(Set a secure random key)*
5. Deploy!
