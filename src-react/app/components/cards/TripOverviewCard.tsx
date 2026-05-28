import { MapPin, Calendar, DollarSign, Cloud, Tag } from "lucide-react";
import { motion } from "motion/react";

interface TripOverviewData {
  destination: string;
  duration: string;
  budget: string;
  weather: string;
  bestTime: string;
  tags: string[];
}

export function TripOverviewCard({ data }: { data: TripOverviewData }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gradient-to-br from-white via-blue-50/30 to-white backdrop-blur-sm rounded-3xl shadow-xl border border-blue-100/50 overflow-hidden"
    >
      <div className="bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-600 px-6 py-4">
        <h3 className="text-white flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          旅行概览
        </h3>
      </div>

      <div className="p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="text-sm text-slate-500 flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              目的地
            </div>
            <div className="font-medium">{data.destination}</div>
          </div>

          <div className="space-y-1">
            <div className="text-sm text-slate-500 flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              行程时长
            </div>
            <div className="font-medium">{data.duration}</div>
          </div>

          <div className="space-y-1">
            <div className="text-sm text-slate-500 flex items-center gap-1.5">
              <DollarSign className="w-4 h-4" />
              预计预算
            </div>
            <div className="font-medium text-blue-600">{data.budget}</div>
          </div>

          <div className="space-y-1">
            <div className="text-sm text-slate-500 flex items-center gap-1.5">
              <Cloud className="w-4 h-4" />
              天气情况
            </div>
            <div className="font-medium">{data.weather}</div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200">
          <div className="text-sm text-slate-500 mb-2 flex items-center gap-1.5">
            <Tag className="w-4 h-4" />
            旅行标签
          </div>
          <div className="flex flex-wrap gap-2">
            {data.tags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1.5 bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-700 rounded-full text-sm border border-blue-100"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200">
          <div className="text-sm text-slate-600 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
            <span className="font-medium text-amber-800">💡 最佳出行时间: </span>
            {data.bestTime}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
