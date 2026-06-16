import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/i18n";
import { localizeClinicalText } from "@/lib/localizeClinicalText";
import type { PatientTrend } from "@/types";

const palette = ["#0b83d8", "#14a085", "#f59e0b", "#8b5cf6"];

type TrendChartProps = {
  trend: PatientTrend;
  index: number;
};

export function TrendChart({ trend, index }: TrendChartProps) {
  const { language } = useI18n();
  const label = localizeClinicalText(trend.label, language);
  const unit = trend.unit ? localizeClinicalText(trend.unit, language) : "";

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-baseline justify-between gap-3 text-sm">
          <span>{label}</span>
          <span className="text-xs font-medium text-muted-foreground">{unit || (language === "zh" ? "趋势值" : "Trend Value")}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="h-40 pt-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trend.points} margin={{ top: 10, right: 8, bottom: 0, left: -20 }}>
            <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                borderRadius: 8,
                border: "1px solid #d7e3ee",
                boxShadow: "0 10px 28px rgba(15, 76, 129, 0.12)",
              }}
              formatter={(value) => [`${value}${unit ? ` ${unit}` : ""}`, label]}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={palette[index % palette.length]}
              strokeWidth={2.5}
              dot={{ r: 3, strokeWidth: 2 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
