import { useState } from "react";
import { ExternalLink, Loader2, Plus } from "lucide-react";

interface ItemBookingActionProps {
  bookingKey?: string;
  fetchLink: (key: string) => Promise<string>;
  accentClass?: string;
}

export function ItemBookingAction({
  bookingKey,
  fetchLink,
  accentClass = "text-blue-600 hover:bg-blue-50",
}: ItemBookingActionProps) {
  const [link, setLink] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    if (!bookingKey || loading || link) return;
    setLoading(true);
    setError(null);
    try {
      const url = await fetchLink(bookingKey);
      setLink(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "获取链接失败");
    } finally {
      setLoading(false);
    }
  };

  if (link) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1 text-xs font-medium underline-offset-2 hover:underline ${accentClass.split(" ")[0]}`}
      >
        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        去预订
      </a>
    );
  }

  return (
    <div className="inline-flex flex-col items-end gap-0.5">
      <button
        type="button"
        onClick={handleClick}
        disabled={!bookingKey || loading}
        title={bookingKey ? "获取预订链接" : "暂无预订信息"}
        aria-label="获取预订链接"
        className={`inline-flex items-center justify-center w-7 h-7 rounded-lg border border-slate-200 text-slate-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${accentClass}`}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Plus className="w-4 h-4" />
        )}
      </button>
      {error ? <span className="text-[10px] text-rose-600 max-w-[120px] text-right leading-tight">{error}</span> : null}
    </div>
  );
}
