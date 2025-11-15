'use client';

import { motion } from 'motion/react';
import { Badge } from '@/components/ui/badge';

const items = [
  'عميل جديد: متجر XYZ – حملة Meta Ads',
  'Lead جديد من CVEEEZ – طلب تصميم سيرة ذاتية',
  'تحديث: مراجعة محتوى حملة DXN تمت الموافقة عليها',
  'موعد متابعة مع عميل WoodArt اليوم الساعة 7م',
  'طلب أتمتة واتساب جديد من عميل XFUSE Marketing',
];

export function ActivityMarquee() {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 backdrop-blur">
      <div className="mb-2 flex items-center gap-2 text-xs text-slate-300">
        <Badge variant="outline" className="border-indigo-400/50 bg-indigo-500/10 text-[11px] text-indigo-100">
          Live Feed
        </Badge>
        <span className="text-[11px] text-slate-400">
          آخر الأنشطة من التيم والعملاء (عرض فقط – مفيش أي داتا حقيقية مربوطة لسه)
        </span>
      </div>

      <div className="relative flex overflow-hidden">
        <motion.div
          className="flex min-w-full gap-4"
          animate={{ x: ['0%', '-100%'] }}
          transition={{ repeat: Infinity, duration: 30, ease: 'linear' }}
        >
          {[...items, ...items].map((item, index) => (
            <div
              key={index}
              className="flex-shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-slate-100"
            >
              {item}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
