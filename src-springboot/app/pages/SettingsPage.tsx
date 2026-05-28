import { User, Bell, Globe, Shield, Palette, CreditCard } from "lucide-react";
import { motion } from "motion/react";

export function SettingsPage() {
  const settingSections = [
    {
      icon: User,
      title: "个人信息",
      description: "管理您的账户信息和偏好",
      items: ["修改头像", "编辑资料", "更改密码"],
    },
    {
      icon: Bell,
      title: "通知设置",
      description: "控制您接收的通知类型",
      items: ["行程提醒", "价格变动", "推荐通知"],
    },
    {
      icon: Globe,
      title: "语言与地区",
      description: "设置语言、货币和时区",
      items: ["简体中文", "CNY ¥", "GMT+8"],
    },
    {
      icon: Palette,
      title: "主题外观",
      description: "自定义界面显示效果",
      items: ["浅色模式", "深色模式", "跟随系统"],
    },
  ];

  return (
    <div className="h-full overflow-y-auto p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-semibold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
            设置
          </h1>
          <p className="text-slate-500 mt-1">管理您的账户和应用偏好</p>
        </div>

        <div className="grid gap-6">
          {settingSections.map((section, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-3xl shadow-lg border border-black/5 overflow-hidden hover:shadow-xl transition-all"
            >
              <div className="p-6 space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/30">
                    <section.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-slate-800">{section.title}</h3>
                    <p className="text-sm text-slate-500 mt-1">{section.description}</p>
                  </div>
                </div>

                <div className="space-y-2 pl-16">
                  {section.items.map((item, i) => (
                    <button
                      key={i}
                      className="w-full text-left px-4 py-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all text-sm text-slate-700 hover:text-blue-600"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
