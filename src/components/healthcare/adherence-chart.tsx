"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { CheckCircle2 } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";

export interface AdherenceChartPoint {
  date: string;
  label: string;
  adherenceIndex?: number | null;
  adherenceEMA?: number | null;
  value?: number | null;
}

interface AdherenceChartProps {
  data: AdherenceChartPoint[];
  title?: string;
  description?: string;
}

export function AdherenceChart({
  data,
  title = "Adherence Index Trajectory",
  description = "Treatment & medication adherence history (100 = full compliance, 0 = non-adherent/missed day) with EMA smoothing."
}: AdherenceChartProps) {
  const validData = (data || []).filter(
    (d) => d.adherenceIndex !== null && d.adherenceIndex !== undefined
  );

  if (!data || data.length === 0 || validData.length === 0) {
    return (
      <Card className="border-slate-200/80 shadow-sm dark:border-slate-800">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div>
              <CardTitle className="text-base font-bold text-slate-900 dark:text-white">
                {title}
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                {description}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center dark:border-slate-800 dark:bg-slate-900/30">
            <CheckCircle2 className="h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
              No Adherence Index data recorded
            </p>
            <p className="text-xs text-slate-500">
              Adherence data will be logged as the patient completes treatment questions.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Format data with safe fallback properties
  const chartPoints = data.map((d) => ({
    label: d.label || d.date?.slice(5, 10) || "Day",
    date: d.date,
    "Daily Adherence": d.adherenceIndex !== null && d.adherenceIndex !== undefined ? d.adherenceIndex : null,
    "EMA Trend": d.adherenceEMA !== null && d.adherenceEMA !== undefined ? d.adherenceEMA : null
  }));

  return (
    <Card className="border-slate-200/80 shadow-sm dark:border-slate-800">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div>
              <CardTitle className="text-base font-bold text-slate-900 dark:text-white">
                {title}
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                {description}
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartPoints}
              margin={{ left: -15, right: 12, top: 10, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="rgba(148, 163, 184, 0.15)"
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#94a3b8" }}
              />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#94a3b8" }}
              />
              <Tooltip
                formatter={(value: unknown, name: unknown) => [
                  typeof value === "number" ? `${value.toFixed(1)}%` : "No data",
                  String(name ?? "Value")
                ]}
                labelFormatter={(label) => `Date: ${String(label ?? "")}`}
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid rgba(226, 232, 240, 0.9)",
                  backgroundColor: "rgba(255, 255, 255, 0.96)",
                  boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.08)",
                  fontSize: "12px",
                  padding: "8px 12px"
                }}
              />
              <Legend
                verticalAlign="top"
                align="right"
                iconType="circle"
                wrapperStyle={{ fontSize: "11px", paddingBottom: "8px" }}
              />
              <Line
                type="monotone"
                dataKey="Daily Adherence"
                stroke="#10b981"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                dot={{ r: 2.5, fill: "#10b981" }}
                activeDot={{ r: 5, fill: "#10b981" }}
                connectNulls
              />
              <Line
                type="monotone"
                dataKey="EMA Trend"
                stroke="#059669"
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 6, fill: "#059669" }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
