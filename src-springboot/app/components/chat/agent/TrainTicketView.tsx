import { Train } from "lucide-react";
import type { TrainSubagentOutput, TrainTicketItem } from "@/types/agentChat";

export function TrainTicketView({ output }: { output: TrainSubagentOutput }) {
  const trains = output.data ?? [];

  if (trains.length === 0) return null;

  return (
    <div className="mt-4 space-y-3">
      <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm hidden sm:block">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs">
            <tr>
              <th className="px-3 py-2.5 font-medium">#</th>
              <th className="px-3 py-2.5 font-medium">车次</th>
              <th className="px-3 py-2.5 font-medium">区间</th>
              <th className="px-3 py-2.5 font-medium">出发</th>
              <th className="px-3 py-2.5 font-medium">到达</th>
              <th className="px-3 py-2.5 font-medium">历时</th>
              <th className="px-3 py-2.5 font-medium">商务座</th>
              <th className="px-3 py-2.5 font-medium">一等座</th>
              <th className="px-3 py-2.5 font-medium">二等座</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {trains.map((train) => {
              const seats = seatMap(train.seat_options);
              return (
                <tr key={train.chart_id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-3 text-slate-400">{train.chart_id}</td>
                  <td className="px-3 py-3 font-semibold text-slate-800">{train.train_no}</td>
                  <td className="px-3 py-3 text-slate-600 text-xs whitespace-nowrap">
                    {train.from_station} → {train.to_station}
                  </td>
                  <td className="px-3 py-3 font-medium text-slate-800">{train.depart_time}</td>
                  <td className="px-3 py-3 font-medium text-slate-800">{train.arrive_time}</td>
                  <td className="px-3 py-3 text-slate-500">{train.duration}</td>
                  <td className="px-3 py-3 text-xs">{formatSeatCell(seats["商务座"])}</td>
                  <td className="px-3 py-3 text-xs">{formatSeatCell(seats["一等座"])}</td>
                  <td className="px-3 py-3 text-xs">{formatSeatCell(seats["二等座"])}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 sm:hidden">
        {trains.map((train) => (
          <TrainCard key={train.chart_id} train={train} />
        ))}
      </div>
    </div>
  );
}

function seatMap(options: TrainTicketItem["seat_options"]) {
  return Object.fromEntries(options.map((s) => [s.seat_type, s]));
}

function formatSeatCell(seat?: { price: number | null; remaining: string }) {
  if (!seat) return "—";
  const price = seat.price != null ? `¥${seat.price}` : "—";
  const stock = seat.remaining.includes("无") ? "无票" : seat.remaining;
  return `${price} / ${stock}`;
}

function TrainCard({ train }: { train: TrainTicketItem }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <Train className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <p className="font-semibold text-slate-800">{train.train_no}</p>
            <p className="text-xs text-slate-500">
              {train.from_station} → {train.to_station}
            </p>
          </div>
        </div>
        <span className="text-xs text-slate-400">#{train.chart_id}</span>
      </div>

      <div className="flex items-center gap-4 text-sm mb-3">
        <div>
          <p className="font-semibold text-slate-800">{train.depart_time}</p>
          <p className="text-xs text-slate-500">出发</p>
        </div>
        <div className="flex-1 text-center text-xs text-slate-400">{train.duration}</div>
        <div className="text-right">
          <p className="font-semibold text-slate-800">{train.arrive_time}</p>
          <p className="text-xs text-slate-500">到达</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {train.seat_options.map((seat) => (
          <div
            key={seat.seat_type}
            className="rounded-xl bg-slate-50 px-3 py-2 text-sm border border-slate-100"
          >
            <p className="font-medium text-slate-700">{seat.seat_type}</p>
            <p className="text-blue-600 font-semibold">
              {seat.price != null ? `¥${seat.price}` : "—"}
            </p>
            <p
              className={`text-xs ${
                seat.remaining.includes("无") ? "text-rose-500" : "text-slate-500"
              }`}
            >
              {seat.remaining}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
