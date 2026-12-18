# VESH — Your Personal AI Wardrobe Stylist

> **Personal Full-Stack AI Project** · React + FastAPI + PostgreSQL/SQLite + Gemini Flash  
> Designed & built by **Priyanka Negi**

[![License: MIT](https://img.shields.io/badge/License-MIT-4A101F.svg)](./LICENSE)
[![Frontend: React + Vite](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite-762A3A.svg)](#6-technology-stack)
[![Backend: FastAPI](https://img.shields.io/badge/Backend-FastAPI%20%2B%20SQLAlchemy-302722.svg)](#6-technology-stack)
[![AI: Gemini Flash](https://img.shields.io/badge/AI-Google%20Gemini%20Flash-525641.svg)](#7-ai-implementation-details)

---

## 1. Product Overview

**VESH** (from the Sanskrit/Hindi word for *attire*) is a full-stack AI personal fashion assistant that turns photos of your existing clothes—flat-lays or photos of yourself wearing an outfit—into an organized digital closet. Using **Google Gemini Vision/Flash** paired with a **zero-API-cost local intelligence engine**, VESH automatically tags garments, learns from your likes/dislikes, tracks outfit rotation, syncs with live weather, auto-schedules weekly outfits, plans capsule travel packing lists, and delivers culturally grounded **Indian Festival Styling (Culture Mode)**.

Unlike generic shopping-first fashion apps, VESH is designed to help people **wear more of what they already own**, with both **guest browser mode** and **authenticated PostgreSQL/SQLite cloud sync** across devices.

---

## 2. Problem Statement

Most people wear roughly 20–30% of their wardrobe regularly while experiencing daily decision fatigue—especially when dressing for:
- **Changing weather & mixed daily contexts** (college, office, evening parties, casual outings).
- **Indian festivals & weddings** (Diwali, Holi, Navratri, Durga Puja, Eid, Onam, Pongal, Sangeet), where colour symbolism, regional weaves, draping, and breathable comfort for long celebrations matter.
- **Travel packing**, where overpacking happens because people pack individual outfits instead of mix-and-match capsules.
- **Closet clutter & impulse buying**, driven by forgetting unused garments or buying duplicate colours/silhouettes.

Existing Western AI styling apps focus heavily on affiliate shopping and Western silhouettes, leaving a major gap for **sustainable, culturally aware styling tailored to Indian wardrobes** and **low-cost hybrid AI architectures**.

---

## 3. Product Vision & Target Audience

### Why VESH?
**VESH** is an original, independently designed personal fashion assistant built to solve everyday styling fatigue and wardrobe under-utilization—with first-class support for Indian ethnic, festive, and fusion wardrobes alongside everyday Western wear.

- **Target Audience:** Students, young professionals, and fashion-conscious individuals (Gen Z & Millennials) who want effortless daily styling, better use of their existing closet, stress-free festival dressing, and smarter travel packing.
- **Core Value Proposition:** Instead of pushing impulse purchases, VESH helps users organize, remix, and rotate what they already own through hybrid AI intelligence and cultural awareness.
- **What Makes VESH Distinct:**
  - **Indian Culture Mode:** 8+ festivals with traditional colour palettes, attire context, and a cultural note per outfit.
  - **Hybrid Intelligence:** Gemini Flash for vision tagging and deep styling, paired with a **zero-API-cost local engine** for duplicate detection, smart matching, rotation, calendar scheduling, and insights.
  - **Hybrid Storage:** Instant **Guest Mode** (`localStorage`) plus authenticated **PostgreSQL/SQLite** (SQLAlchemy) sync across devices.
  - **Swappable AI Provider Wrapper:** All AI calls live in a single file (`backend/app/ai_provider.py`), allowing effortless model/provider switching.
  - **1-Step Personal Style Setup:** Onboarding asks for preferred fashion category (`Women's`, `Men's`, `Unisex`, `All`) and feeds it directly into AI styling prompts.

---

## 4. Open-Source Repository Reference & License

VESH was designed after studying the open-source digital wardrobe ecosystem (without copying any repository):

| Repository | Description | License | What VESH Learned / Studied |
| --- | --- | --- | --- |
| **[Sardrobe](https://github.com/omarkawach/sardrobe)** (`omarkawach/sardrobe`) | Open-source AI digital wardrobe with browser-based image processing & packing lists | **MIT License** | Performing image resizing/prep on the client before upload to minimize bandwidth & server cost |
| **[Wardrowbe](https://github.com/Anyesh/wardrowbe)** (`Anyesh/wardrowbe`) | Self-hosted wardrobe manager with AI tagging & weather/history suggestions | **MIT License** | Decoupling AI model calls behind a provider abstraction and combining wear history with weather |
| **[Libre-Closet](https://github.com/Lazztech/Libre-Closet)** (`Lazztech/Libre-Closet`) | Self-hosted wardrobe organizer and outfit planner | **AGPL-3.0** | Category taxonomy and self-hosted closet ergonomics |

**VESH License:** Released under the **[MIT License](./LICENSE)**.

---

## 5. Features & Screenshots

### Core Pages
1. **Home** — Brand hero, live closet/utilization/weather stats, **Today's Automatic Smart Pick**, and quick destinations.
2. **My Wardrobe** — Flat-lay & worn-photo upload (auto-resized to `≤1024px`), AI auto-tagging & auto-categorization across 7 categories, inline tag/category/pattern editing, **Duplicate Detection**, and **Smart Matching** drawer.
3. **Outfit Generator** — Context-aware styling (**College, Office, Party, Festival, Wedding, Casual**), live weather sync (Open-Meteo), instant local suggestions, **Generate 3 Gemini AI Outfits**, and Like / Replace / Save / Wear Today actions.
4. **Culture Mode** — 8 curated Indian festivals (**Diwali, Holi, Navratri & Garba, Durga Puja, Eid-ul-Fitr, Onam, Pongal & Makar Sankranti, Wedding & Sangeet**) with traditional palettes and a dedicated **Cultural Note** per outfit.
5. **Smart Planner** — 3 integrated tabs:
   - **Outfit Calendar:** 7-day auto-scheduled, non-repeating outfits with per-day event selector, Swap, and Mark Worn.
   - **Wardrobe Insights:** Closet utilization %, Unused Pieces, Most Worn Favourites, Learned AI Taste Profile, and New Unexplored Combinations.
   - **Travel Packing:** Capsule packing list (checkable & persisted), weather essentials checklist, and day-by-day outfit schedule via Gemini AI (`POST /api/travel-plan`) or instant local mode.
6. **Saved Looks** — Filterable personal lookbook (`All`, `Everyday`, `Culture Mode`).
7. **Case Study** — Product vision, problem statement, open-source ecosystem references, and system architecture.

### 12 Intelligent Automations
1. Smart Outfit Suggestions · 2. Outfit Rotation · 3. AI Preference Learning · 4. Automatic Wardrobe Organisation (Category, Colour, Pattern & Duplicate Detection) · 5. Smart Matching · 6. Live Weather Automation (Open-Meteo) · 7. 7-Day Outfit Calendar · 8. Wardrobe Insights · 9. Travel Packing Automation · 10. Smart Notifications Bell · 11. Context-Aware Styling · 12. Feedback Automation (Like, Dislike/Replace, Save, Wear Today) — plus **Registration/Login with Personal Style Setup (`Women's`, `Men's`, `Unisex`, `All`)**.

### Screenshots
> *Add screenshots in `docs/screenshots/` after deployment or local capture (Home, My Wardrobe with Smart Match, Outfit Generator, Culture Mode, Smart Planner, and Personal Style Setup modal).*

---

## 6. Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite 6, Tailwind CSS 3, React Router 7, Lucide Icons |
| **Backend** | Python 3.12, FastAPI, Pydantic v2, Uvicorn, Pillow |
| **Database** | SQLAlchemy 2 + **PostgreSQL** (`psycopg`, ready for Supabase / Neon / Render) with automatic **SQLite** fallback for zero-config local development |
| **AI** | Google Gemini API (`gemini-3.5-flash-lite` via `google-genai` SDK) with structured JSON schemas |
| **Weather** | Open-Meteo Forecast & Geocoding APIs (free, no API key required, 30-min client cache) |
| **Auth & Security** | Salted `scrypt` password hashing, opaque bearer session tokens, backend-only `GEMINI_API_KEY`, per-IP sliding-window rate limiter, CORS allowlist |
| **Deployment** | Frontend on **Vercel** (`frontend/vercel.json`) · Backend + PostgreSQL on **Render** (`render.yaml`) |

---

## 7. AI Implementation Details

- **Single Swappable Provider Wrapper** (`backend/app/ai_provider.py`): All Gemini SDK calls live strictly behind an abstract `AIProvider` interface (`tag_item`, `generate_outfits`, `generate_travel_plan`). Swapping to OpenAI, Anthropic, or a local Ollama model only touches this one file.
- **Structured JSON & Anti-Hallucination Guardrails** (`backend/app/schemas.py`):
  - Every Gemini call specifies `response_mime_type="application/json"` and a strict Pydantic `response_schema`.
  - Outfit and travel responses are cross-checked against the user's submitted `item_ids` so hallucinated garments never reach the UI.
  - Culture Mode enforces a non-empty `culture_note` on all 3 outfits.
- **Personalization Loop**: User likes, dislikes, saved looks, fashion category (`Women's`/`Men's`/`Unisex`/`All`), and recently worn rotation IDs are summarized into `UserPreferences` and injected into every `POST /api/outfits` and `POST /api/travel-plan` prompt.
- **Hybrid Cost Optimization**: Routine operations (duplicate detection, colour-harmony smart matching, calendar rotation, wear insights, and notifications) run deterministically in `frontend/src/utils/wardrobeIntelligence.js` with **zero API cost**.

### Backend API Routes
| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/health` | Server status, `ai_configured`, provider, model, and active `database` (`postgresql` / `sqlite`) |
| `GET` | `/api/festivals` | Curated Indian festivals dataset for Culture Mode |
| `POST` | `/api/tag-item` | Multipart image → `{ category, type, colour, pattern, style, occasions }` |
| `POST` | `/api/outfits` | Wardrobe + context/weather/mood/festival + learned preferences → 3 validated outfits |
| `POST` | `/api/travel-plan` | Wardrobe + destination/duration/weather/vibe → capsule packing list + daily outfit plan |
| `POST` | `/api/auth/register` | Create user account (salted `scrypt`) with `fashion_category` |
| `POST` | `/api/auth/login` | Authenticate user and issue session token |
| `PATCH` | `/api/auth/profile` | Update user's preferred `fashion_category` |
| `GET` / `PUT` | `/api/state` | Load and sync authenticated user's wardrobe, saved looks, feedback, calendar & travel plan |

---

## 8. Installation Instructions

### Prerequisites
- Python **3.11+**
- Node.js **20+** and npm
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Clone & Start Backend
```bash
git clone https://github.com/PRIYANKA-NEGI-28/VESH_-YOUR-PERSONAL-AI-STYLIST-.git
cd VESH_-YOUR-PERSONAL-AI-STYLIST-/backend

python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# Edit backend/.env and set GEMINI_API_KEY=your_real_key
# Optional: set DATABASE_URL=postgresql://... for Supabase/Neon/Render Postgres (defaults to SQLite)

uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Run backend automated tests:
```bash
.venv/bin/python -m pytest -v
```

### 2. Start Frontend
```bash
cd ../frontend
npm install
npm run dev
```

Open **http://127.0.0.1:5173** (API docs available at **http://127.0.0.1:8000/docs**).

---

## 9. Live Deployment & Submission Links

- **Live Web App (Vercel):** *(Add your Vercel deployment URL after deploying `frontend/`)*
- **Live Backend API (Render):** *(Add your Render deployment URL after deploying `render.yaml`)*
- **Personal Portfolio Domain:** *(Add your personal domain, e.g. `https://priyankanegi.dev`)*
- **YouTube Demo Video (5–10 min):** *(Add your YouTube link — see [`YOUTUBE_SCRIPT.md`](./YOUTUBE_SCRIPT.md) for the script)*
- **GitHub Repository:** https://github.com/PRIYANKA-NEGI-28/VESH_-YOUR-PERSONAL-AI-STYLIST-

### Quick Deploy Steps
1. **Backend + PostgreSQL (Render):** Connect this repo on [Render](https://render.com) → **New Blueprint** (reads [`render.yaml`](./render.yaml)). Set `GEMINI_API_KEY` and `CORS_ORIGINS` (your Vercel URL).
2. **Frontend (Vercel):** Import this repo on [Vercel](https://vercel.com) → set **Root Directory** to `frontend` → add env var `VITE_API_BASE_URL=https://<your-render-service>.onrender.com` → Deploy (`frontend/vercel.json` handles SPA routing).
3. **Custom Domain:** Link your deployed project from your personal developer portfolio domain (e.g., Cloudflare Registrar, Namecheap, or Porkbun).

---

## 10. Future Scope

- **Multi-Garment Detection from a Single Outfit Photo:** Automatically crop and extract top, bottom, dupatta, and footwear as separate closet items from one full-body mirror selfie.
- **Cloud Object Storage (S3 / Cloudflare R2 / Supabase Storage):** Store high-resolution garment thumbnails externally for very large wardrobes (500+ items).
- **Virtual Try-On & Background Removal:** Integrate lightweight client-side background removal (inspired by Sardrobe) and optional virtual try-on previews.
- **Google Calendar Integration:** Automatically pull real upcoming meetings, trips, and weddings into the 7-day Outfit Calendar.
- **Regional Indian Fashion Depth:** Expand Culture Mode with state-specific styling guides (e.g., Kanjeevaram, Chanderi, Bandhani, Banarasi, Chikankari) and sustainable cost-per-wear analytics.
