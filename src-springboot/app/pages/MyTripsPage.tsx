import { Calendar, MapPin, Download, Share2, Clock } from "lucide-react";
import { motion } from "motion/react";

export function MyTripsPage() {
  const trips = [
    {
      id: 1,
      destination: "东京",
      dates: "2026-06-01 至 2026-06-05",
      days: 5,
      status: "即将出行",
      image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80",
      progress: 75,
    },
    {
      id: 2,
      destination: "首尔",
      dates: "2026-07-15 至 2026-07-20",
      days: 6,
      status: "规划中",
      image: "https://images.unsplash.com/photo-1601297183305-6df142704ea2?w=800&q=80",
      progress: 40,
    },
  ];

  return (
    <div className="h-full overflow-y-auto p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              我的行程
            </h1>
            <p className="text-slate-500 mt-1">管理和查看您的所有旅行计划</p>
          </div>
          <button className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all hover:scale-105">
            创建新行程
          </button>
        </div>

        <div className="grid gap-6">
          {trips.map((trip, index) => (
            <motion.div
              key={trip.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-3xl shadow-xl border border-black/5 overflow-hidden hover:shadow-2xl transition-all"
            >
              <div className="flex">
                <div className="w-64 h-48 relative overflow-hidden">
                  <img
                    src={trip.image}
                    alt={trip.destination}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent"></div>
                  <div className="absolute bottom-4 left-4">
                    <h3 className="text-white text-2xl font-bold">{trip.destination}</h3>
                    <p className="text-white/90 text-sm">{trip.days} 天行程</p>
                  </div>
                </div>

                <div className="flex-1 p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Calendar className="w-4 h-4" />
                        <span className="text-sm">{trip.dates}</span>
                      </div>
                      <div className="inline-block px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm">
                        {trip.status}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                        <Share2 className="w-5 h-5 text-slate-600" />
                      </button>
                      <button className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                        <Download className="w-5 h-5 text-slate-600" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">行程完成度</span>
                      <span className="font-semibold text-blue-600">{trip.progress}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${trip.progress}%` }}
                        transition={{ delay: index * 0.1 + 0.3, duration: 0.6 }}
                        className="h-full bg-gradient-to-r from-blue-500 to-cyan-600 rounded-full"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button className="flex-1 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-cyan-700 transition-all shadow-lg shadow-blue-500/30">
                      查看详情
                    </button>
                    <button className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-medium hover:bg-slate-200 transition-all">
                      编辑行程
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
