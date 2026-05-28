import { DollarSign, Plane, Hotel, Utensils, Car, Ticket } from "lucide-react";
import { motion } from "motion/react";

const budgetItems = [
  { icon: Plane, label: "机票", amount: 2800, color: "blue", percentage: 30 },
  { icon: Hotel, label: "住宿", amount: 2400, color: "purple", percentage: 25 },
  { icon: Utensils, label: "餐饮", amount: 1500, color: "orange", percentage: 16 },
  { icon: Car, label: "交通", amount: 800, color: "green", percentage: 9 },
  { icon: Ticket, label: "门票", amount: 1500, color: "pink", percentage: 20 },
];

export function BudgetPanel() {
  const total = budgetItems.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="p-4 border-t border-black/5 bg-white/60 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-white via-slate-50 to-white rounded-2xl shadow-lg border border-black/5 overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-cyan-600 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <DollarSign className="w-5 h-5" />
            <span className="font-semibold">智能预算</span>
          </div>
          <div className="text-white font-bold">¥{total.toLocaleString()}</div>
        </div>

        {/* Budget Items */}
        <div className="p-4 space-y-3">
          {budgetItems.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="space-y-2"
            >
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      item.color === "blue"
                        ? "bg-blue-100 text-blue-600"
                        : item.color === "purple"
                          ? "bg-purple-100 text-purple-600"
                          : item.color === "orange"
                            ? "bg-orange-100 text-orange-600"
                            : item.color === "green"
                              ? "bg-green-100 text-green-600"
                              : "bg-pink-100 text-pink-600"
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                  </div>
                  <span className="text-slate-700">{item.label}</span>
                  <span className="text-xs text-slate-500">({item.percentage}%)</span>
                </div>
                <div className="font-semibold text-slate-800">¥{item.amount.toLocaleString()}</div>
              </div>

              {/* Progress Bar */}
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${item.percentage}%` }}
                  transition={{ delay: index * 0.1 + 0.3, duration: 0.6 }}
                  className={`h-full rounded-full ${
                    item.color === "blue"
                      ? "bg-gradient-to-r from-blue-400 to-blue-600"
                      : item.color === "purple"
                        ? "bg-gradient-to-r from-purple-400 to-purple-600"
                        : item.color === "orange"
                          ? "bg-gradient-to-r from-orange-400 to-orange-600"
                          : item.color === "green"
                            ? "bg-gradient-to-r from-green-400 to-green-600"
                            : "bg-gradient-to-r from-pink-400 to-pink-600"
                  }`}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
