import { Link } from 'react-router-dom';
import {
  Shield,
  Layers,
  CheckCircle2,
  Cpu,
  Image as ImageIcon,
  Sun,
  ArrowRight,
  TrendingUp,
  GitBranch,
  Database,
} from 'lucide-react';

export default function CaseStudy() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Title */}
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-wine">
          Product &amp; Engineering Case Study
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl text-burgundy leading-tight">
          VESH: Designing an AI Personal Stylist for Sustainable &amp; Indian Cultural Styling
        </h1>
        <p className="text-base text-muted leading-relaxed">
          An original, independently built full-stack personal fashion assistant powered by React,
          FastAPI, PostgreSQL/SQLite, and Google Gemini Flash—helping people organize and wear more
          of the clothes they already own.
        </p>
      </header>

      {/* Problem & Product Vision */}
      <section className="card border-rose bg-surface p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-wine" />
          <h2 className="font-editorial text-3xl text-burgundy">
            Problem &amp; Product Vision
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-rose/70 bg-ivory p-4 space-y-2">
            <span className="tag-pill text-[11px]">The Problem</span>
            <h3 className="font-editorial text-2xl text-burgundy">Decision Fatigue &amp; Unused Closets</h3>
            <p className="text-xs text-muted leading-relaxed">
              Most people regularly wear only a small fraction of their wardrobe while facing daily
              decision fatigue across changing weather, mixed contexts (college, office, parties),
              and travel packing. Indian festivals add another layer of nuance—colour symbolism,
              regional weaves, and breathable comfort for long celebrations.
            </p>
          </div>

          <div className="rounded-xl border border-rose/70 bg-ivory p-4 space-y-2">
            <span className="ai-pill text-[11px]">The VESH Approach</span>
            <h3 className="font-editorial text-2xl text-burgundy">
              Wear More of What You Own
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              Instead of pushing impulse purchases, VESH combines multimodal Gemini Vision tagging
              with a dedicated <strong>Indian Festival Culture Mode</strong>, a{' '}
              <strong>hybrid zero-API-cost local intelligence engine</strong> for routine
              automations, 1-step Personal Style Setup, and an open swappable AI provider layer.
            </p>
          </div>
        </div>
      </section>

      {/* Open-Source Ecosystem */}
      <section className="card p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2">
          <GitBranch className="h-5 w-5 text-sage-dark" />
          <h2 className="font-editorial text-3xl text-burgundy">Open-Source Ecosystem Studied</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <a
            href="https://github.com/omarkawach/sardrobe"
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-border bg-ivory p-4 space-y-1 hover:border-wine transition-colors"
          >
            <p className="font-bold text-burgundy">Sardrobe · MIT License</p>
            <p className="text-muted leading-relaxed">
              AI digital wardrobe using client-side image processing and packing lists. Inspired
              VESH&apos;s browser-side ≤1024px image resizing.
            </p>
          </a>
          <a
            href="https://github.com/Anyesh/wardrowbe"
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-border bg-ivory p-4 space-y-1 hover:border-wine transition-colors"
          >
            <p className="font-bold text-burgundy">Wardrowbe · MIT License</p>
            <p className="text-muted leading-relaxed">
              Self-hosted wardrobe manager with AI tagging &amp; weather/history recommendations.
              Inspired VESH&apos;s provider abstraction.
            </p>
          </a>
          <a
            href="https://github.com/Lazztech/Libre-Closet"
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-border bg-ivory p-4 space-y-1 hover:border-wine transition-colors"
          >
            <p className="font-bold text-burgundy">Libre-Closet · AGPL-3.0</p>
            <p className="text-muted leading-relaxed">
              Self-hosted wardrobe organizer &amp; outfit planner. Informed VESH&apos;s 7-category
              closet taxonomy.
            </p>
          </a>
        </div>
      </section>

      {/* Architecture Overview */}
      <section className="card p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-wine" />
          <h2 className="font-editorial text-3xl text-burgundy">System Architecture</h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm">
          <div className="rounded-xl border border-rose/70 bg-ivory p-4 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-wine">
              1. React + Vite
            </p>
            <p className="font-semibold text-ink">Client &amp; Local Engine</p>
            <p className="text-xs text-muted leading-relaxed">
              ≤1024px image resizing, guest <code className="text-ink">localStorage</code>, Open-Meteo
              weather sync, and zero-cost local matching/rotation/insights.
            </p>
          </div>

          <div className="rounded-xl border border-rose/70 bg-ivory p-4 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-wine">
              2. FastAPI API
            </p>
            <p className="font-semibold text-ink">Auth &amp; Guardrails</p>
            <p className="text-xs text-muted leading-relaxed">
              Salted <code className="text-ink">scrypt</code> auth, bearer sessions, Pillow image
              checks, sliding-window rate limits, and strict Pydantic v2 schemas.
            </p>
          </div>

          <div className="rounded-xl border border-rose/70 bg-ivory p-4 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-wine">
              3. PostgreSQL / SQLite
            </p>
            <p className="font-semibold text-ink">SQLAlchemy ORM</p>
            <p className="text-xs text-muted leading-relaxed">
              Relational schema (<code className="text-ink">users</code>,{' '}
              <code className="text-ink">wardrobe_items</code>,{' '}
              <code className="text-ink">user_states</code>) ready for Supabase/Neon/Render
              PostgreSQL via <code className="text-ink">DATABASE_URL</code>.
            </p>
          </div>

          <div className="rounded-xl border border-sage/60 bg-sage-soft p-4 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-sage-dark">
              4. Gemini Flash
            </p>
            <p className="font-semibold text-ink">Swappable Wrapper</p>
            <p className="text-xs text-muted leading-relaxed">
              All AI calls live in <code className="text-ink">app/ai_provider.py</code> behind an
              abstract <code className="text-ink">AIProvider</code> interface with backend-only{' '}
              <code className="text-ink">GEMINI_API_KEY</code>.
            </p>
          </div>
        </div>
      </section>

      {/* Key Engineering Decisions */}
      <section className="space-y-4">
        <h2 className="font-editorial text-3xl text-burgundy">Key Engineering &amp; UX Decisions</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="card p-5 flex gap-3.5">
            <Database className="h-5 w-5 shrink-0 text-wine mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-ink">Hybrid Guest + PostgreSQL Sync</h3>
              <p className="text-xs text-muted leading-relaxed">
                Users can try VESH immediately as a guest, and once they sign up their wardrobe,
                saved looks, feedback, calendar, and travel plan automatically migrate and sync to
                PostgreSQL (or SQLite locally).
              </p>
            </div>
          </div>

          <div className="card p-5 flex gap-3.5">
            <Shield className="h-5 w-5 shrink-0 text-wine mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-ink">Backend-Only Secrets &amp; Rate Limits</h3>
              <p className="text-xs text-muted leading-relaxed">
                <code className="text-ink">GEMINI_API_KEY</code> is never bundled into Vite. All AI
                routes are protected by an in-memory per-IP sliding-window rate limiter.
              </p>
            </div>
          </div>

          <div className="card p-5 flex gap-3.5">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-sage-dark mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-ink">Anti-Hallucination JSON Validation</h3>
              <p className="text-xs text-muted leading-relaxed">
                Every Gemini response uses structured JSON schemas and cross-checks returned{' '}
                <code className="text-ink">item_ids</code> against the user&apos;s real wardrobe so
                invented items never reach the UI.
              </p>
            </div>
          </div>

          <div className="card p-5 flex gap-3.5">
            <ImageIcon className="h-5 w-5 shrink-0 text-wine mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-ink">1024px Client-Side Image Resizing</h3>
              <p className="text-xs text-muted leading-relaxed">
                Downscales phone camera photos (4–10 MB) to ≤1024px JPEG before upload, cutting
                bandwidth by ~90% and speeding up vision inference.
              </p>
            </div>
          </div>

          <div className="card p-5 flex gap-3.5">
            <Sun className="h-5 w-5 shrink-0 text-burgundy mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-ink">Culture Mode for Indian Festivals</h3>
              <p className="text-xs text-muted leading-relaxed">
                Supplies traditional palettes, typical silhouettes, and seasonal context across 8+
                Indian festivals so every outfit includes a respectful, practical cultural note.
              </p>
            </div>
          </div>

          <div className="card p-5 flex gap-3.5">
            <Cpu className="h-5 w-5 shrink-0 text-sage-dark mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-ink">12 Hybrid Automations</h3>
              <p className="text-xs text-muted leading-relaxed">
                Combines Gemini Flash with deterministic local intelligence (duplicate detection,
                smart matching, rotation cooldown, 7-day calendar, insights, and notifications) to
                minimize API costs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="rounded-2xl border border-burgundy p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-burgundy text-ivory">
        <div>
          <h2 className="font-editorial text-3xl text-ivory">Explore VESH Live</h2>
          <p className="text-xs text-rose mt-1">
            Load the Demo Wardrobe, run Smart Match, or generate Culture Mode festival outfits.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/wardrobe"
            className="inline-flex items-center gap-2 rounded-xl bg-wine px-4 py-2.5 text-sm font-semibold text-white hover:bg-wine-dark transition-colors"
          >
            <span>Open My Wardrobe</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/planner"
            className="inline-flex items-center gap-2 rounded-xl bg-ivory/10 border border-rose/40 px-4 py-2.5 text-sm font-semibold text-ivory hover:bg-ivory/20 transition-colors"
          >
            <span>Open Smart Planner</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
