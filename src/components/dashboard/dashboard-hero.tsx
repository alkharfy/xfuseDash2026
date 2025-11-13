"use client";

import { motion } from "motion/react";

export function DashboardHero() {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-950 to-black p-5 sm:p-8 md:p-10 shadow-[0_0_80px_rgba(15,23,42,0.9)]">
      {/* خلفية beams / spotlight */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-10 top-0 h-48 w-48 rounded-full bg-[radial-gradient(circle_at_center,rgba(129,140,248,0.45),transparent_60%)] blur-md" />
        <div className="absolute right-[-40px] bottom-[-40px] h-64 w-64 rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.35),transparent_60%)] blur-xl" />
        <div className="absolute inset-x-10 top-10 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
      </div>

      <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        {/* النص */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="space-y-3 md:space-y-4"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1 text-[11px] font-medium text-slate-200 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            XFUSE Command Center
          </div>

          <h1 className="text-balance text-2xl sm:text-3xl md:text-4xl font-semibold leading-tight text-white">
            لوحة تحكم الفريق التسويقي  
            <span className="block bg-gradient-to-r from-indigo-400 via-sky-300 to-fuchsia-400 bg-clip-text text-transparent">
              كل الأرقام المهمة في نظرة واحدة
            </span>
          </h1>

          <p className="max-w-xl text-sm sm:text-base text-slate-300/90">
            تابع أداء الحملات، العملاء، والحضور اليومي في لوحة واحدة.
            صممت خصيصًا لفريق XFUSE علشان كل حد يعرف أولوياته النهارده.
          </p>

          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-[11px] text-slate-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Real-time Insights
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-[11px] text-slate-200">
              Motion + Tailwind + shadcn
            </span>
          </div>
        </motion.div>

        {/* كارت جانبي “اليوم في سطرين” */}
        <motion.div
          initial={{ opacity: 0, x: 32, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
          className="mt-4 w-full max-w-xs self-end rounded-2xl border border-white/10 bg-black/40 p-4 text-sm text-slate-100 backdrop-blur-lg md:mt-0"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-slate-400">
                Today&apos;s Focus
              </p>
              <p className="mt-1 text-sm font-medium">
                العملاء الجدد + متابعة الحملات الجارية
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-xs font-semibold">
              XF
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 text-[11px] text-slate-300">
            <div className="space-y-1">
              <p className="text-slate-400">عملاء اليوم</p>
              <p className="text-lg font-semibold text-white">+12</p>
            </div>
            <div className="space-y-1">
              <p className="text-slate-400">حملات فعّالة</p>
              <p className="text-lg font-semibold text-white">5</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
