"use client";

import { motion } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Users, DollarSign, Target, CheckCircle, Clock, TrendingUp } from 'lucide-react';

type Stat = {
  title: string;
  value: string;
  icon: string;
  color: string;
};

type StatsGridProps = {
  stats: Stat[];
};

const iconMap = {
  Users,
  Activity,
  Target,
  DollarSign,
  Clock,
  CheckCircle,
  TrendingUp,
};

export function StatsGrid({ stats }: StatsGridProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat, i) => {
        const IconComponent = iconMap[stat.icon as keyof typeof iconMap];

        return (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: i * 0.1, ease: "easeOut" }}
          >
            <Card className="relative h-full overflow-hidden border border-border/70 bg-card/80 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="pointer-events-none absolute inset-x-0 -top-10 h-24 bg-gradient-to-br from-primary/15 via-accent/10 to-transparent" />
              <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                  {IconComponent && <IconComponent className={`h-5 w-5 ${stat.color}`} />}
                </div>
              </CardHeader>
              <CardContent className="relative">
                <div className="text-2xl font-semibold tracking-tight">
                  {stat.value}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
