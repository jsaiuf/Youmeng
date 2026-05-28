import { Plane } from "lucide-react";
import { fetchFlightBookingLink } from "@/api/chat";
import type { FlightOption, FlightSubagentOutput } from "@/types/agentChat";
import { ItemBookingAction } from "./ItemBookingAction";

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h <= 0) return `${m} 分钟`;
  return m > 0 ? `${h} 小时 ${m} 分` : `${h} 小时`;
}

function formatTime(iso: string): string {
  const part = iso.includes(" ") ? iso.split(" ")[1] : iso;
  return part?.slice(0, 5) ?? iso;
}

export function FlightSearchView({ output }: { output: FlightSubagentOutput }) {
  const flights = output.data?.flights ?? [];
  const insights = output.data?.price_insights;

  return (
    <div className="mt-4 space-y-3">
      {flights.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm hidden md:block">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs">
              <tr>
                <th className="px-3 py-2.5 font-medium">#</th>
                <th className="px-3 py-2.5 font-medium">航班</th>
                <th className="px-3 py-2.5 font-medium">出发</th>
                <th className="px-3 py-2.5 font-medium">到达</th>
                <th className="px-3 py-2.5 font-medium">时长</th>
                <th className="px-3 py-2.5 font-medium text-right">价格</th>
                <th className="px-3 py-2.5 font-medium text-right w-16" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {flights.map((option) => (
                <FlightTableRow key={option.chart_id} option={option} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {insights && (
        <div className="rounded-2xl bg-blue-50/80 border border-blue-100 px-4 py-3 text-sm text-slate-700">
          {insights.lowest_price != null && (
            <p>
              最低价 <span className="font-semibold text-blue-700">{insights.lowest_price}</span>
              {insights.price_level && (
                <span className="ml-2 text-slate-500">（{insights.price_level}）</span>
              )}
            </p>
          )}
          {insights.typical_price_range && insights.typical_price_range.length >= 2 && (
            <p className="text-slate-500 mt-1">
              常见价格区间：{insights.typical_price_range[0]} – {insights.typical_price_range[1]}
            </p>
          )}
        </div>
      )}

      {flights.map((option) => (
        <FlightCard key={option.chart_id} option={option} />
      ))}
    </div>
  );
}

function FlightTableRow({ option }: { option: FlightOption }) {
  const leg = option.flights[0];
  if (!leg) return null;

  return (
    <tr className="hover:bg-slate-50/80">
      <td className="px-3 py-3 text-slate-400">{option.chart_id}</td>
      <td className="px-3 py-3">
        <p className="font-medium text-slate-800">
          {leg.airline} {leg.flight_number}
        </p>
        <p className="text-xs text-slate-500">{leg.airplane}</p>
      </td>
      <td className="px-3 py-3 whitespace-nowrap">
        <p className="font-medium">{formatTime(leg.departure_airport.time)}</p>
        <p className="text-xs text-slate-500">{leg.departure_airport.id}</p>
      </td>
      <td className="px-3 py-3 whitespace-nowrap">
        <p className="font-medium">{formatTime(leg.arrival_airport.time)}</p>
        <p className="text-xs text-slate-500">{leg.arrival_airport.id}</p>
      </td>
      <td className="px-3 py-3 text-slate-500">{formatDuration(option.total_duration)}</td>
      <td className="px-3 py-3 text-right font-semibold text-blue-600 whitespace-nowrap">
        {option.price} {option.currency}
      </td>
      <td className="px-3 py-3 text-right">
        <ItemBookingAction
          bookingKey={option.booking_token}
          fetchLink={fetchFlightBookingLink}
        />
      </td>
    </tr>
  );
}

function FlightCard({ option }: { option: FlightOption }) {
  const leg = option.flights[0];
  if (!leg) return null;

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm md:hidden">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          {option.airline_logo || leg.airline_logo ? (
            <img
              src={option.airline_logo || leg.airline_logo}
              alt=""
              className="w-8 h-8 object-contain shrink-0"
            />
          ) : (
            <Plane className="w-5 h-5 text-blue-600 shrink-0" />
          )}
          <div className="min-w-0">
            <p className="font-medium text-slate-800 truncate">
              {leg.airline} · {leg.flight_number}
            </p>
            <p className="text-xs text-slate-500">{option.type}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <p className="text-lg font-semibold text-blue-600">
            {option.price} {option.currency}
          </p>
          <p className="text-xs text-slate-500">#{option.chart_id}</p>
          <ItemBookingAction
            bookingKey={option.booking_token}
            fetchLink={fetchFlightBookingLink}
          />
        </div>
      </div>

      <div className="flex items-center gap-3 text-sm">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-slate-800">{formatTime(leg.departure_airport.time)}</p>
          <p className="text-xs text-slate-500 truncate">
            {leg.departure_airport.id} {leg.departure_airport.name}
          </p>
        </div>
        <div className="shrink-0 text-center px-2">
          <p className="text-xs text-slate-400">{formatDuration(option.total_duration)}</p>
          <div className="w-16 h-px bg-slate-200 my-1 mx-auto" />
          <p className="text-[10px] text-slate-400">{leg.airplane}</p>
        </div>
        <div className="flex-1 min-w-0 text-right">
          <p className="font-semibold text-slate-800">{formatTime(leg.arrival_airport.time)}</p>
          <p className="text-xs text-slate-500 truncate">
            {leg.arrival_airport.id} {leg.arrival_airport.name}
          </p>
        </div>
      </div>

      {leg.travel_class && <p className="mt-2 text-xs text-slate-500">{leg.travel_class}</p>}
    </div>
  );
}
