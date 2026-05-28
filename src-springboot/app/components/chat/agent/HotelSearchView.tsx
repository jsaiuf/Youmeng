import { Building2, Star } from "lucide-react";
import { fetchHotelBookingLink } from "@/api/chat";
import type { HotelItem, HotelSubagentOutput } from "@/types/agentChat";
import { ItemBookingAction } from "./ItemBookingAction";

export function HotelSearchView({ output }: { output: HotelSubagentOutput }) {
  const hotels = output.data ?? [];

  if (hotels.length === 0) return null;

  return (
    <div className="mt-4 space-y-3">
      <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm hidden sm:block">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs">
            <tr>
              <th className="px-4 py-2.5 font-medium">#</th>
              <th className="px-4 py-2.5 font-medium">酒店</th>
              <th className="px-4 py-2.5 font-medium">星级</th>
              <th className="px-4 py-2.5 font-medium">房型</th>
              <th className="px-4 py-2.5 font-medium">设施</th>
              <th className="px-4 py-2.5 font-medium text-right">总价</th>
              <th className="px-4 py-2.5 font-medium text-right w-16" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {hotels.map((hotel) => (
              <HotelTableRow key={hotel.chart_id} hotel={hotel} />
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 sm:hidden">
        {hotels.map((hotel) => (
          <HotelCard key={hotel.chart_id} hotel={hotel} />
        ))}
      </div>
    </div>
  );
}

function HotelTableRow({ hotel }: { hotel: HotelItem }) {
  return (
    <tr className="hover:bg-slate-50/80">
      <td className="px-4 py-3 text-slate-400">{hotel.chart_id}</td>
      <td className="px-4 py-3 font-medium text-slate-800">{hotel.name}</td>
      <td className="px-4 py-3">
        <span className="inline-flex items-center gap-0.5 text-amber-500">
          {Array.from({ length: hotel.star_rating }).map((_, i) => (
            <Star key={i} className="w-3 h-3 fill-current" />
          ))}
        </span>
      </td>
      <td className="px-4 py-3 text-slate-600 max-w-[200px]">{hotel.room_name}</td>
      <td className="px-4 py-3 text-xs text-slate-500 max-w-[180px] line-clamp-2">
        {hotel.highlight_amenities.slice(0, 4).join(" · ")}
      </td>
      <td className="px-4 py-3 text-right font-semibold text-violet-600 whitespace-nowrap">
        {hotel.total_price} {hotel.currency}
      </td>
      <td className="px-4 py-3 text-right">
        <ItemBookingAction
          bookingKey={hotel.booking_hash}
          fetchLink={fetchHotelBookingLink}
          accentClass="text-violet-600 hover:bg-violet-50"
        />
      </td>
    </tr>
  );
}

function HotelCard({ hotel }: { hotel: HotelItem }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="w-4 h-4 text-violet-600 shrink-0" />
            <p className="font-semibold text-slate-800">{hotel.name}</p>
          </div>
          <div className="flex items-center gap-1 text-amber-500 text-xs mb-2">
            {Array.from({ length: hotel.star_rating }).map((_, i) => (
              <Star key={i} className="w-3 h-3 fill-current" />
            ))}
            <span className="text-slate-400 ml-1">#{hotel.chart_id}</span>
          </div>
          <p className="text-sm text-slate-600 line-clamp-2">{hotel.room_name}</p>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <p className="text-lg font-semibold text-violet-600">
            {hotel.total_price} {hotel.currency}
          </p>
          <ItemBookingAction
            bookingKey={hotel.booking_hash}
            fetchLink={fetchHotelBookingLink}
            accentClass="text-violet-600 hover:bg-violet-50"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-3">
        {hotel.breakfast && (
          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs">
            含早餐
          </span>
        )}
        {hotel.refundable && (
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs">
            可退款
          </span>
        )}
      </div>

      {hotel.highlight_amenities.length > 0 && (
        <p className="mt-2 text-xs text-slate-500 line-clamp-2">
          {hotel.highlight_amenities.join(" · ")}
        </p>
      )}
    </div>
  );
}
