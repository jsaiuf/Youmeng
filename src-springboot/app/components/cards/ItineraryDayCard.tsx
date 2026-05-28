import { Clock, MapPin, Star, Heart, RefreshCw, Navigation } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

interface Spot {
  name: string;
  image: string;
  rating: number;
  time: string;
  duration: string;
  tags: string[];
  description: string;
  cost: string;
}

interface ItineraryDayData {
  day: number;
  title: string;
  spots: Spot[];
}

export function ItineraryDayCard({ data }: { data: ItineraryDayData }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Day Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
          <span className="font-semibold">D{data.day}</span>
        </div>
        <div>
          <h3 className="font-semibold text-slate-800">{data.title}</h3>
          <p className="text-sm text-slate-500">{data.spots.length} 个景点</p>
        </div>
      </div>

      {/* Spots */}
      <div className="space-y-3">
        {data.spots.map((spot, index) => (
          <SpotCard key={index} spot={spot} index={index} />
        ))}
      </div>
    </motion.div>
  );
}

function SpotCard({ spot, index }: { spot: Spot; index: number }) {
  const [isFavorite, setIsFavorite] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -4, scale: 1.01 }}
      className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-black/5 group"
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={spot.image}
          alt={spot.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0"></div>

        {/* Time Badge */}
        <div className="absolute top-3 left-3 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-full text-sm font-medium flex items-center gap-1.5 shadow-lg">
          <Clock className="w-3.5 h-3.5 text-blue-600" />
          {spot.time}
        </div>

        {/* Rating */}
        <div className="absolute top-3 right-3 px-3 py-1.5 bg-amber-500/90 backdrop-blur-sm rounded-full text-sm font-medium flex items-center gap-1 text-white shadow-lg">
          <Star className="w-3.5 h-3.5 fill-white" />
          {spot.rating}
        </div>

        {/* Title */}
        <div className="absolute bottom-3 left-3 right-3">
          <h4 className="text-white font-semibold text-lg mb-1">{spot.name}</h4>
          <div className="flex items-center gap-1.5 text-white/90 text-sm">
            <MapPin className="w-3.5 h-3.5" />
            <span>{spot.duration}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 space-y-4">
        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {spot.tags.map((tag, i) => (
            <span
              key={i}
              className="px-3 py-1 bg-gradient-to-r from-slate-100 to-slate-50 text-slate-700 rounded-full text-xs border border-slate-200"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Description */}
        <p className="text-sm text-slate-600 leading-relaxed">{spot.description}</p>

        {/* Cost */}
        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-500">人均消费:</span>
          <span className="font-semibold text-blue-600">{spot.cost}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={() => setIsFavorite(!isFavorite)}
            className={`flex-1 py-2.5 rounded-xl transition-all font-medium text-sm ${
              isFavorite
                ? "bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/30"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700"
            }`}
          >
            <Heart className={`w-4 h-4 inline-block mr-1.5 ${isFavorite ? "fill-white" : ""}`} />
            {isFavorite ? "已收藏" : "收藏"}
          </button>
          <button className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all font-medium text-sm">
            <RefreshCw className="w-4 h-4 inline-block mr-1.5" />
            替换
          </button>
          <button className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white transition-all font-medium text-sm shadow-lg shadow-blue-500/30">
            <Navigation className="w-4 h-4 inline-block mr-1.5" />
            导航
          </button>
        </div>
      </div>
    </motion.div>
  );
}
