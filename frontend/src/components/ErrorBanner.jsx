import { AlertCircle, RefreshCw, Sparkles } from 'lucide-react';

export default function ErrorBanner({
  title = 'Something went wrong',
  message,
  onRetry,
  demoFallbackAction,
  demoFallbackLabel = 'Preview Demo Outfits',
}) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="rounded-2xl border border-wine/35 bg-wine-soft p-4 text-ink"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 shrink-0 text-wine mt-0.5" />
        <div className="flex-1 space-y-2">
          <p className="text-sm font-semibold text-burgundy">{title}</p>
          <p className="text-sm text-ink/90 leading-relaxed">{message}</p>
          {(onRetry || demoFallbackAction) && (
            <div className="flex flex-wrap gap-2 pt-1">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-wine px-3.5 py-2 text-xs font-semibold text-white hover:bg-burgundy transition-colors"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Try again
                </button>
              )}
              {demoFallbackAction && (
                <button
                  type="button"
                  onClick={demoFallbackAction}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sage bg-sage-soft px-3.5 py-2 text-xs font-semibold text-sage-dark hover:bg-sage/25 transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {demoFallbackLabel}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
