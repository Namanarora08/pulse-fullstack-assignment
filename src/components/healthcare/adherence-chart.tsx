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
import { HEALTH_COLORS } from "@/lib/colors";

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
      <Card className="bg-[#1C1C1E] border-white/[0.08] shadow-apple-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#007AFF]/10 text-[#007AFF] border border-[#007AFF]/25">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div>
              <CardTitle className="text-sm font-semibold text-white">
                {title}
              </CardTitle>
              <CardDescription className="text-xs text-zinc-400">
                {description}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.08] bg-[#121214] p-6 text-center">
            <CheckCircle2 className="h-7 w-7 text-zinc-500 mb-2" />
            <p className="text-sm font-medium text-zinc-300">
              No Adherence Index data recorded
            </p>
            <p className="text-xs text-zinc-500 mt-0.5 max-w-sm">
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
    "7-Day Trend (EMA)": d.adherenceEMA !== null && d.adherenceEMA !== undefined ? d.adherenceEMA : null
  }));

  return (
    <Card className="bg-[#1C1C1E] border-white/[0.08] shadow-apple-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#007AFF]/10 text-[#007AFF] border border-[#007AFF]/25">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div>
              <CardTitle className="text-sm font-bold text-white">
                {title}
              </CardTitle>
              <CardDescription className="text-xs text-zinc-400">
                {description}
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64 w-full pt-3">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartPoints}
              margin={{ left: -20, right: 12, top: 10, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="rgba(255, 255, 255, 0.06)"
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#8E8E93" }}
              />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#8E8E93" }}
              />
              <Tooltip
                formatter={(value: unknown, name: unknown) => [
                  typeof value === "number" ? `${value.toFixed(1)}%` : "No data",
                  String(name ?? "Value")
                ]}
                labelFormatter={(label) => `Date: ${String(label ?? "")}`}
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  backgroundColor: "#18181B",
                  boxShadow: "0 8px 24px rgba(0, 0, 0, 0.6)",
                  fontSize: "12px",
                  color: "#FAFAFA",
                  padding: "8px 12px"
                }}
                itemStyle={{ color: "#E4E4E7", fontSize: "12px" }}
              />
              <Legend
                verticalAlign="top"
                align="right"
                iconType="circle"
                wrapperStyle={{ fontSize: "11px", paddingBottom: "12px" }}
              />
              <Line
                type="monotone"
                dataKey="Daily Adherence"
                stroke="#5AC8FA"
                strokeWidth={1.5}
                strokeDasharray="3 3"
                dot={{ r: 2.5, fill: "#5AC8FA" }}
                activeDot={{ r: 4.5, fill: "#5AC8FA" }}
                connectNulls
              />
              <Line
                type="monotone"
                dataKey="7-Day Trend (EMA)"
                stroke={HEALTH_COLORS.adherence.primary}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5.5, fill: HEALTH_COLORS.adherence.primary, stroke: "#FFFFFF", strokeWidth: 1.5 }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

