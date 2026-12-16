# AI Wardrobe Stylist (VESH)

Upload photos of your clothes, let Gemini Flash automatically tag each piece into a structured digital closet, and generate 3 curated outfits tailored to your **occasion**, **weather**, **mood**, and **Indian festivals (Culture Mode)**—with a short cultural note per festival outfit.

- **No login for MVP:** Wardrobe items and saved looks stay privately in your browser (`localStorage`).
- **Backend-only AI key:** `GEMINI_API_KEY` lives strictly in `backend/.env` and is never exposed in the frontend.
- **Swappable AI provider:** All AI calls live in a single wrapper (`backend/app/ai_provider.py`).
- **Strict JSON validation:** Every AI response is requested as structured JSON and validated with Pydantic before reaching the UI.
- **Browser-side image resizing:** Uploaded photos are resized to ≤1024px in the browser before upload.
- **Demo Mode included:** One-click 8-piece pre-tagged sample wardrobe (including Indian ethnic and everyday pieces) with loading skeletons, friendly errors, and per-IP rate limiting.

---

## Project Structure

```text
VESH/
├── README.md
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py          # FastAPI routes, CORS, error handling
│   │   ├── config.py        # Environment settings
│   │   ├── schemas.py       # Pydantic request/response & AI JSON schemas
│   │   ├── ai_provider.py   # Single swappable AI provider wrapper (Gemini Flash)
│   │   ├── festivals.py     # Curated Indian festivals dataset
│   │   └── rate_limit.py    # Sliding-window per-IP rate limiter
│   └── tests/
│       └── test_api.py      # Route, validation, and rate-limit tests
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx
        ├── api/client.js
        ├── data/demoWardrobe.js
        ├── hooks/useLocalStorage.js
        ├── utils/imageResize.js
        ├── components/
        └── pages/           # Home, Wardrobe, OutfitGenerator, CultureMode, SavedLooks, CaseStudy
```

---

## Quick Start

### 1. Backend (Python FastAPI)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Copy environment template and add your Google Gemini API key
cp .env.example .env
# Edit backend/.env and set GEMINI_API_KEY=your_real_key

uvicorn app.main:app --reload --port 8000
```

Run backend tests:

```bash
cd backend
.venv/bin/python -m pytest -v
```

### 2. Frontend (React + Vite + Tailwind CSS)

```bash
cd frontend
npm install
cp .env.example .env   # Optional; Vite proxies /api and /health to localhost:8000 in dev
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Backend API Routes

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/health` | Returns server status, `ai_configured` boolean, active provider, and model |
| `GET` | `/api/festivals` | Returns curated Indian festivals (Diwali, Holi, Navratri, Durga Puja, Eid, Onam, Pongal, Wedding/Sangeet) |
| `POST` | `/api/tag-item` | Multipart image upload → validated JSON `{ type, colour, style, occasions }` |
| `POST` | `/api/outfits` | Wardrobe items + occasion/weather/mood (+ optional festival) → 3 validated outfits `{ title, item_ids, why, culture_note }` |

---

## Swapping the AI Provider

All AI SDK calls are isolated inside `backend/app/ai_provider.py`. To switch from Gemini Flash to another provider:

1. Subclass `AIProvider` in `backend/app/ai_provider.py` and implement `tag_item` and `generate_outfits`.
2. Return your new provider inside `get_ai_provider()` based on `AI_PROVIDER` in `backend/.env`.

---

## Deployment Notes

- **Backend:** Deploy `backend/` on Render, Railway, Fly.io, or Cloud Run with `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Set `GEMINI_API_KEY` and `CORS_ORIGINS` (your frontend origin) as environment variables.
- **Frontend:** Deploy `frontend/` (`npm run build` → `dist/`) on Vercel, Netlify, or Cloudflare Pages. Set `VITE_API_BASE_URL` to your deployed backend URL.
