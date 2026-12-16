import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, X, Sparkles, CalendarDays, BarChart3, CloudSun } from 'lucide-react';

const ICON_MAP = {
  daily: Sparkles,
  calendar: CalendarDays,
  insight: BarChart3,
  weather: CloudSun,
};

export default function NotificationCenter({ notifications = [], onDismiss }) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-rose bg-surface text-burgundy hover:bg-rose-soft transition-colors"
        aria-label={`Smart notifications (${notifications.length} active)`}
        title="Smart Notifications"
      >
        <Bell className="h-4 w-4" />
        {notifications.length > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-wine px-1 text-[10px] font-bold text-white">
            {notifications.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-rose bg-surface shadow-lg z-40 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-ivory">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-burgundy">
                Smart Notifications
              </p>
              <p className="text-[11px] text-muted">
                Daily picks, upcoming outfits &amp; closet insights
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-muted hover:text-ink"
              aria-label="Close notifications"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-border">
            {notifications.length === 0 ? (
              <p className="p-6 text-center text-xs text-muted">
                You&apos;re all caught up! Load clothes or schedule your week to receive smart reminders.
              </p>
            ) : (
              notifications.map((n) => {
                const Icon = ICON_MAP[n.type] || Sparkles;
                return (
                  <div key={n.id} className="p-3.5 flex items-start gap-3 hover:bg-ivory/60 transition-colors">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sage-soft border border-sage/50 text-sage-dark mt-0.5">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-xs font-semibold text-ink leading-snug">{n.title}</p>
                      <p className="text-[11px] text-muted leading-relaxed">{n.body}</p>
                      {n.actionTo && (
                        <Link
                          to={n.actionTo}
                          onClick={() => setOpen(false)}
                          className="inline-block text-[11px] font-semibold text-wine hover:underline pt-0.5"
                        >
                          {n.actionLabel} →
                        </Link>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDismiss(n.id)}
                      className="text-muted hover:text-ink p-1"
                      aria-label={`Dismiss notification ${n.title}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
