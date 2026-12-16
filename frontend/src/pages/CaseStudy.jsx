import { Link } from 'react-router-dom';
import {
  Shield,
  Layers,
  CheckCircle2,
  Cpu,
  Image as ImageIcon,
  Sun,
  ArrowRight,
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
          Designing VESH: Sustainable AI styling with Indian cultural context
        </h1>
        <p className="text-base text-muted leading-relaxed">
          A full-stack MVP that turns personal clothing photos into a structured digital wardrobe
          and generates occasion-, weather-, mood-, and festival-aware outfits without requiring
          user accounts or exposing AI credentials.
        </p>
      </header>

      {/* Problem & Solution */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="card p-6 space-y-2">
          <h2 className="font-editorial text-2xl text-burgundy">The Problem</h2>
          <p className="text-sm text-muted leading-relaxed">
            Most people wear a small fraction of their closet—especially when styling for
            occasion-specific weather or Indian festivals where colour symbolism, breathability,
            and regional silhouettes matter. Generic fashion apps push new purchases instead of
            helping users remix what they already own.
          </p>
        </div>
        <div className="card p-6 space-y-2">
          <h2 className="font-editorial text-2xl text-burgundy">The Approach</h2>
          <p className="text-sm text-muted leading-relaxed">
            VESH combines multimodal vision tagging (Gemini Flash) with strict backend JSON
            validation and a dedicated Culture Mode for Indian festivals. Every outfit suggestion
            references only verified garment IDs from the user&apos;s own browser-stored closet.
          </p>
        </div>
      </section>

      {/* Architecture Overview */}
      <section className="card p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-wine" />
          <h2 className="font-editorial text-3xl text-burgundy">System Architecture</h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 text-sm">
          <div className="rounded-xl border border-rose/70 bg-ivory p-4 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-wine">
              1. Browser (React + Vite)
            </p>
            <p className="font-semibold text-ink">Client-side resize &amp; storage</p>
            <p className="text-xs text-muted leading-relaxed">
              Resizes uploaded photos to ≤1024px JPEG via HTML5 Canvas before upload; stores
              wardrobe thumbnails and saved looks in <code className="text-ink">localStorage</code>{' '}
              with zero login friction.
            </p>
          </div>

          <div className="rounded-xl border border-rose/70 bg-ivory p-4 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-wine">
              2. FastAPI Backend
            </p>
            <p className="font-semibold text-ink">Validation &amp; Guardrails</p>
            <p className="text-xs text-muted leading-relaxed">
              Enforces MIME &amp; Pillow image checks, per-IP sliding-window rate limiting, and
              strict Pydantic schemas across <code className="text-ink">/api/tag-item</code>,{' '}
              <code className="text-ink">/api/outfits</code>, and{' '}
              <code className="text-ink">/api/festivals</code>.
            </p>
          </div>

          <div className="rounded-xl border border-sage/60 bg-sage-soft p-4 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-sage-dark">
              3. AI Provider Wrapper
            </p>
            <p className="font-semibold text-ink">Swappable Gemini Flash</p>
            <p className="text-xs text-muted leading-relaxed">
              All AI calls live exclusively in <code className="text-ink">app/ai_provider.py</code>{' '}
              behind an abstract <code className="text-ink">AIProvider</code> class, keeping{' '}
              <code className="text-ink">GEMINI_API_KEY</code> strictly server-side.
            </p>
          </div>
        </div>
      </section>

      {/* Key Engineering Decisions */}
      <section className="space-y-4">
        <h2 className="font-editorial text-3xl text-burgundy">Key Engineering &amp; UX Decisions</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="card p-5 flex gap-3.5">
            <Shield className="h-5 w-5 shrink-0 text-wine mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-ink">Backend-Only Secrets &amp; Rate Limits</h3>
              <p className="text-xs text-muted leading-relaxed">
                <code className="text-ink">GEMINI_API_KEY</code> is loaded only in FastAPI via
                environment variables and never bundled into the Vite frontend. A sliding-window
                rate limiter protects AI endpoints from accidental spikes.
              </p>
            </div>
          </div>

          <div className="card p-5 flex gap-3.5">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-sage-dark mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-ink">Strict JSON &amp; Wardrobe ID Validation</h3>
              <p className="text-xs text-muted leading-relaxed">
                Every AI response uses structured JSON output, is parsed through Pydantic models,
                and has its <code className="text-ink">item_ids</code> cross-checked against the
                user&apos;s submitted wardrobe so hallucinated items never reach the UI.
              </p>
            </div>
          </div>

          <div className="card p-5 flex gap-3.5">
            <ImageIcon className="h-5 w-5 shrink-0 text-wine mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-ink">1024px Client-Side Image Resizing</h3>
              <p className="text-xs text-muted leading-relaxed">
                Phone camera photos (4–10 MB) are downscaled to ~1024px before upload, cutting
                bandwidth by ~90% and speeding up vision inference, while compact 480px thumbnails
                keep <code className="text-ink">localStorage</code> fast and light.
              </p>
            </div>
          </div>

          <div className="card p-5 flex gap-3.5">
            <Sun className="h-5 w-5 shrink-0 text-burgundy mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-ink">Culture Mode for Indian Festivals</h3>
              <p className="text-xs text-muted leading-relaxed">
                A curated festival dataset supplies traditional palettes, typical silhouettes, and
                seasonal context to the model, ensuring each Culture Mode outfit includes a
                respectful, practical cultural note.
              </p>
            </div>
          </div>

          <div className="card p-5 flex gap-3.5 sm:col-span-2">
            <Cpu className="h-5 w-5 shrink-0 text-sage-dark mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-ink">Provider-Swappable Abstraction &amp; Demo Mode</h3>
              <p className="text-xs text-muted leading-relaxed">
                Switching from Gemini Flash to another multimodal provider requires implementing
                two methods (<code className="text-ink">tag_item</code> and{' '}
                <code className="text-ink">generate_outfits</code>) in{' '}
                <code className="text-ink">backend/app/ai_provider.py</code>. Meanwhile, Demo Mode
                ships 8 pre-tagged garments with crisp offline illustrations so anyone can test the
                entire experience in seconds.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="rounded-2xl border border-burgundy p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-burgundy text-ivory">
        <div>
          <h2 className="font-editorial text-3xl text-ivory">Try the live experience</h2>
          <p className="text-xs text-rose mt-1">
            Load the Demo Wardrobe or upload your own clothes to see the pipeline in action.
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
            to="/culture"
            className="inline-flex items-center gap-2 rounded-xl bg-ivory/10 border border-rose/40 px-4 py-2.5 text-sm font-semibold text-ivory hover:bg-ivory/20 transition-colors"
          >
            <span>Explore Culture Mode</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
