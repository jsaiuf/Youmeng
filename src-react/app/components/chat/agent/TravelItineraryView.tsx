import { useState } from "react";
import { Calendar, Clock, MapPin, Plane, Building2 } from "lucide-react";
import type { ItinerarySubagentOutput } from "@/types/agentChat";
import { Button } from "@/app/components/ui/button";
import { AddTransportDialog } from "./AddTransportDialog";
import { AddHotelDialog } from "./AddHotelDialog";

export function TravelItineraryView({ output }: { output: ItinerarySubagentOutput }) {
  const title = output.title ?? "行程规划";
  const summary = output.summary ?? "";
  const days = output.days ?? [];
  const destination = output.travel_context?.destination;

  const [transportDay, setTransportDay] = useState<string | null>(null);
  const [hotelContext, setHotelContext] = useState<{
    date: string;
    location?: string;
  } | null>(null);

  return (
    <div className="mt-4 space-y-4">
      <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100 p-4">
        <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
        {summary && <p className="text-sm text-slate-600 mt-2 leading-relaxed">{summary}</p>}
        {output.narrative && (
          <p className="text-sm text-slate-500 mt-2 leading-relaxed">{output.narrative}</p>
        )}
        {destination && (
          <p className="text-xs text-blue-600 mt-2 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {destination}
            {output.travel_context?.dates && (
              <span className="text-slate-500 ml-2">
                {output.travel_context.dates.start} — {output.travel_context.dates.end}
              </span>
            )}
          </p>
        )}
      </div>

      {days.map((day) => (
        <div
          key={day.day}
          className="rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-sm"
        >
          <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white text-sm font-semibold">
              D{day.day}
            </div>
            <div>
              <p className="font-medium text-slate-800">{day.title}</p>
              <p className="text-xs text-slate-500 flex items-center gap-2">
                <Calendar className="w-3 h-3" />
                {day.date}
                {day.weather && <span>· {day.weather}</span>}
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-50">
            {day.schedule.map((item) => (
              <div key={item.order} className="px-4 py-3">
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-medium flex items-center justify-center shrink-0 mt-0.5">
                    {item.order}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-800">{item.place}</p>
                    {item.recommended_time && (
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        {item.recommended_time}
                        {item.duration && <span>· {item.duration}</span>}
                      </p>
                    )}
                    {item.activity && (
                      <p className="text-sm text-blue-600 mt-1">{item.activity}</p>
                    )}
                    {item.description && (
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">{item.description}</p>
                    )}
                    {item.transport && (
                      <p className="text-xs text-slate-400 mt-1">{item.transport}</p>
                    )}
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    {item.images && item.images.length > 0 && (
                      <div className="flex gap-2 mt-2 overflow-x-auto">
                        {item.images.slice(0, 3).map((src) => (
                          <img
                            key={src}
                            src={src}
                            alt=""
                            className="h-16 w-24 rounded-lg object-cover shrink-0"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 px-4 py-3 border-t border-slate-100 bg-slate-50/60">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-blue-700 border-blue-200 hover:bg-blue-50"
              onClick={() => setTransportDay(day.date)}
            >
              <Plane className="w-3.5 h-3.5" />
              添加火车|飞机
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-violet-700 border-violet-200 hover:bg-violet-50"
              onClick={() =>
                setHotelContext({
                  date: day.date,
                  location: day.schedule[0]?.place ?? destination,
                })
              }
            >
              <Building2 className="w-3.5 h-3.5" />
              添加酒店
            </Button>
          </div>
        </div>
      ))}

      <AddTransportDialog
        open={transportDay !== null}
        onOpenChange={(open) => !open && setTransportDay(null)}
        defaultDate={transportDay ?? undefined}
      />
      <AddHotelDialog
        open={hotelContext !== null}
        onOpenChange={(open) => !open && setHotelContext(null)}
        defaultDate={hotelContext?.date}
        defaultLocation={hotelContext?.location}
      />
    </div>
  );
}
