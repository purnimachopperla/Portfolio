"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Datum = { name: string; value: number };

/**
 * Single-series horizontal bar chart. Identity comes from the axis labels
 * (not color), so one accent hue is correct and CVD-safe (see dataviz skill).
 * Colors are read from CSS tokens so light/dark stay validated.
 */
export function StatsBarChart({
  data,
  label = "Value",
}: {
  data: Datum[];
  label?: string;
}) {
  const [colors, setColors] = React.useState({
    fill: "#ea580c",
    grid: "#e7ddd0",
    text: "#6b625b",
  });

  // Read the resolved token values from the DOM (updates with theme).
  React.useEffect(() => {
    const read = () => {
      const s = getComputedStyle(document.documentElement);
      setColors({
        fill: s.getPropertyValue("--chart-1").trim() || "#ea580c",
        grid: s.getPropertyValue("--chart-grid").trim() || "#e7ddd0",
        text: s.getPropertyValue("--muted-foreground").trim() || "#6b625b",
      });
    };
    read();
    // Re-read when the theme class flips.
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => obs.disconnect();
  }, []);

  return (
    <ResponsiveContainer width="100%" height={Math.max(160, data.length * 48)}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 40, bottom: 4, left: 8 }}
        barCategoryGap={10}
      >
        <CartesianGrid
          horizontal={false}
          stroke={colors.grid}
          strokeDasharray="3 3"
        />
        <XAxis
          type="number"
          tick={{ fill: colors.text, fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          allowDecimals={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          width={110}
          tick={{ fill: colors.text, fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: "color-mix(in oklab, var(--accent) 8%, transparent)" }}
          contentStyle={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 10,
            color: "var(--foreground)",
            fontSize: 13,
          }}
          labelStyle={{ color: "var(--foreground)", fontWeight: 600 }}
          formatter={(v) => [Number(v).toLocaleString(), label]}
        />
        <Bar
          dataKey="value"
          radius={[0, 4, 4, 0]}
          isAnimationActive
          animationDuration={900}
          label={{
            position: "right",
            fill: colors.text,
            fontSize: 12,
            formatter: (v: React.ReactNode) => Number(v).toLocaleString(),
          }}
        >
          {data.map((d) => (
            <Cell key={d.name} fill={colors.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
