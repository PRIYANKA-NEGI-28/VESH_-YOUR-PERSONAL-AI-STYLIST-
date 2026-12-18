# VESH — 7-Minute YouTube Presentation Script (Assignment 8)

**Target Duration:** 6.5–8 minutes (Assignment requirement: 5–10 minutes)  
**Tip:** Record your screen with OBS, Loom, or QuickTime (`Cmd + Shift + 5`) showing the live deployed VESH app (or `http://127.0.0.1:5173`) and your GitHub README/code for the tech stack section.

---

## 0:00 – 0:50 | 1. Introduction & Problem Statement
*(Show: VESH Home page)*

> "Hi everyone, I'm Priyanka Negi, and I built **VESH** — my own personal AI wardrobe stylist.
>
> Most of us only wear about 20 to 30 percent of the clothes sitting in our closet. Every morning we face decision fatigue — especially when dressing for changing weather, switching between college, office, and parties, or styling for Indian festivals where colours, weaves, and comfort matter. On top of that, people overpack for trips and accidentally buy duplicates of clothes they already own. Most fashion apps try to solve this by pushing you to buy *more* clothes instead of helping you wear what you already have."

---

## 0:50 – 1:50 | 2. Market & Open-Source Ecosystem Research
*(Show: VESH Case Study page or GitHub README Section 4)*

> "While designing VESH as my own original project, I studied the open-source digital wardrobe ecosystem to see what works well technically:
> - **Sardrobe** (MIT License) for client-side image processing before upload,
> - **Wardrowbe** (MIT License) for AI provider abstractions and weather/history pairing, and
> - **Libre-Closet** (AGPL-3.0) for closet category taxonomy.
>
> *(Optional for Assignment 8 rubric: add 2–3 sentences here about the specific startup/product you personally choose to reference for market research.)*"

---

## 1:50 – 2:30 | 3. Why This Needs a Solution & What Makes VESH Unique
*(Show: VESH Case Study page)*

> "Most mainstream fashion apps focus on Western silhouettes, affiliate shopping, and heavy cloud rendering. I designed **VESH** around sustainable, everyday styling for Indian wardrobes with four core pillars:
> 1. **Culture Mode** for 8+ Indian festivals — Diwali, Holi, Navratri, Durga Puja, Eid, Onam, Pongal, and Weddings — with a dedicated cultural note per outfit.
> 2. **Hybrid Intelligence** — using Gemini Flash for vision and deep styling, while running routine tasks like duplicate detection, smart matching, rotation, and calendar scheduling locally at **zero API cost**.
> 3. **Hybrid Storage** — instant guest mode plus real **PostgreSQL/SQLite database sync** when signed in.
> 4. **Open, Swappable AI Architecture** — all AI calls live in a single wrapper file (`ai_provider.py`)."

---

## 2:30 – 5:15 | 4 & 5. Proposed Product & Live Demonstration
*(Click through each screen live while speaking)*

1. **Sign Up & Personal Style Setup (0:30):**  
   Click **Sign Up / Log In** → register an account → show the **Personal Style Setup** onboarding screen choosing **Women's / Men's / Unisex / All** → show the header updating (`Priyanka · Women's`). Mention this preference is saved in the database and sent to Gemini AI.
2. **My Wardrobe — Auto-Categorization, Duplicate Check & Smart Match (0:45):**  
   Show **My Wardrobe** grouped by category (`Tops & Kurtas`, `Bottoms`, `Outerwear & Layers`, `Dupattas & Drapes`, `Footwear`). Upload a photo (or explain flat-lay/worn-photo upload resized to ≤1024px in the browser, auto-detecting category, colour, pattern, and duplicates). Click **Smart Match** on a garment to show instant complementary matches with match percentages and **Save Matched Look**.
3. **Outfit Generator — Context, Weather, Feedback & Gemini AI (0:40):**  
   Go to **Outfits**. Show **live weather sync** (Open-Meteo) and **Context-Aware Styling** (College, Office, Party, Festival, Wedding, Casual). Point out that instant smart suggestions appear immediately without calling the API. Click **Like**, **Replace** (instant fresh swap), and **Wear Today** (logs to rotation cooldown). Then click **Generate 3 Gemini AI Outfits** to show live Gemini Flash output.
4. **Culture Mode (0:30):**  
   Go to **Culture Mode** → select **Diwali** → show traditional palette & cultural summary → click **Style 3 Diwali Outfits** → highlight the **Cultural Note** on each outfit card and click **Save**.
5. **Smart Planner & Smart Notifications (0:40):**  
   Go to **Smart Planner**:
   - **Outfit Calendar:** 7 auto-scheduled non-repeating days with event dropdowns and **Swap**.
   - **Wardrobe Insights:** Closet utilization %, unused pieces, most-worn favourites, **Learned AI Taste Profile** (showing Fashion Category + preferred colours/styles), and unexplored combos.
   - **Travel Packing:** Enter `Jaipur`, `3 days`, click **Generate AI Travel Plan** → show checkable capsule packing list, essentials, and day-by-day plan.
   - Open the **Smart Notifications** bell in the header to show daily picks, upcoming looks, and unused-item reminders.

---

## 5:15 – 6:20 | 6. AI Features & Technology Stack
*(Show: VS Code / GitHub repo — `ai_provider.py`, `schemas.py`, `database.py`, `wardrobeIntelligence.js`)*

> "Quickly walking through the stack:
> - **Frontend:** React 19, Vite, Tailwind CSS with a custom VESH brand palette (Deep Burgundy, Warm Ivory, Wine, Muted Sage for AI elements, Dusty Rose, and Espresso).
> - **Backend:** Python FastAPI with Pydantic v2 validation, Pillow image verification, per-IP rate limiting, and salted `scrypt` authentication.
> - **Database:** SQLAlchemy ORM with relational tables (`users`, `wardrobe_items`, `user_states`) — configured for **PostgreSQL** in production (Supabase/Neon/Render via `DATABASE_URL`) and SQLite locally.
> - **AI:** Google Gemini (`gemini-3.5-flash-lite`) inside one swappable `AIProvider` wrapper. Every call requests structured JSON and is validated against the user's real `item_ids` so the model can never hallucinate clothes you don't own. The `GEMINI_API_KEY` stays strictly on the backend."

---

## 6:20 – 7:00 | 7. Future Scope & Closing
*(Show: Deployed live link / personal portfolio domain / GitHub repo)*

> "In the future, I plan to add:
> - **Multi-garment detection** to automatically split one full-body mirror selfie into separate top, bottom, and footwear items.
> - **Cloud object storage** (like Cloudflare R2 or S3) for very large wardrobes.
> - **Google Calendar integration** and **client-side background removal** with optional virtual try-on.
> - Even deeper regional Indian textile guides and cost-per-wear sustainability analytics.
>
> All source code is publicly available on GitHub under the MIT license, deployed live, and linked from my personal developer portfolio. Thanks for watching!"
