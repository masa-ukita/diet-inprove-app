"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WeightLog } from "@/lib/types";

// アプリ既存のブランドカラー(emerald-600)を単一系列の色として採用
const SERIES_COLOR = "#059669";
const GRID_COLOR = "#e1e0d9";
const AXIS_COLOR = "#898781";
const TARGET_COLOR = "#898781";

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

interface ChartPoint {
  recorded_at: string;
  weight_kg: number;
}

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartPoint }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-lg bg-white px-3 py-2 text-xs shadow-md border border-neutral-100">
      <p className="text-neutral-400">{formatDate(point.recorded_at)}</p>
      <p className="font-semibold text-neutral-900">{point.weight_kg} kg</p>
    </div>
  );
}

export default function WeightChart({
  logs,
  targetWeightKg,
}: {
  logs: WeightLog[];
  targetWeightKg?: number;
}) {
  if (logs.length < 2) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-5 h-48 flex items-center justify-center text-sm text-neutral-400 text-center px-8">
        体重を2回以上記録するとグラフが表示されます
      </div>
    );
  }

  const data: ChartPoint[] = logs.map((log) => ({
    recorded_at: log.recorded_at,
    weight_kg: log.weight_kg,
  }));
  const weights = data.map((d) => d.weight_kg);
  const min = Math.min(...weights, targetWeightKg ?? Infinity);
  const max = Math.max(...weights, targetWeightKg ?? -Infinity);
  const padding = Math.max(0.5, (max - min) * 0.15);

  return (
    <div className="bg-white rounded-2xl shadow-sm p-4">
      <h2 className="text-sm font-medium text-neutral-500 mb-2">体重の推移</h2>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={GRID_COLOR} />
            <XAxis
              dataKey="recorded_at"
              tickFormatter={formatDate}
              tick={{ fontSize: 11, fill: AXIS_COLOR }}
              axisLine={{ stroke: GRID_COLOR }}
              tickLine={false}
              minTickGap={24}
            />
            <YAxis
              domain={[min - padding, max + padding]}
              tick={{ fontSize: 11, fill: AXIS_COLOR }}
              axisLine={false}
              tickLine={false}
              width={36}
            />
            {targetWeightKg != null && (
              <ReferenceLine
                y={targetWeightKg}
                stroke={TARGET_COLOR}
                strokeDasharray="4 4"
                label={{ value: "目標", position: "insideTopRight", fontSize: 11, fill: TARGET_COLOR }}
              />
            )}
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: GRID_COLOR, strokeWidth: 1 }} />
            <Line
              type="monotone"
              dataKey="weight_kg"
              stroke={SERIES_COLOR}
              strokeWidth={2}
              dot={{ r: 3, fill: SERIES_COLOR, strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
