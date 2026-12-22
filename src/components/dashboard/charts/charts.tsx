"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { type ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { taka } from "@/lib/listing";
import { PIE_COLORS } from "@/lib/chart-colors";

export { PIE_COLORS };

// axis labels follow the theme's quiet text colour; the chart library's own grey is too faint on the dark themes
const AXIS_TEXT = "var(--muted-foreground)";

const monthLabel = (month: string) => new Date(`${month}-01T00:00:00Z`).toLocaleString("en-GB", { month: "short", timeZone: "UTC" });
// money axes: the taka sign as on every total, with k for thousands to keep the labels short ("৳20k", "৳7.5k")
const compact = (value: number) => (value >= 100000 ? `৳${Math.round(value / 1000)}k` : value >= 1000 ? `৳${Number((value / 1000).toFixed(1))}k` : `৳${value}`);

// Charts are drawn for the eye; screen readers get the same figures as a plain table instead.
function SrTable({ caption, rows }: { caption: string; rows: [string, string][] }) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <tbody>
        {rows.map(([name, value], index) => (
          <tr key={`${name}-${index}`}>
            <th scope="row">{name}</th>
            <td>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ChartCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 border bg-card p-5">
      <h2 className="font-sans text-base font-semibold">{title}</h2>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function MoneyAreaChart({ data, dataKey, label }: { data: Record<string, number | string>[]; dataKey: string; label: string }) {
  const config = { [dataKey]: { label, color: "var(--chart-1)" } } satisfies ChartConfig;
  const rows: [string, string][] = data.map((row) => [monthLabel(String(row.month)), taka(Number(row[dataKey]))]);
  return (
    <>
    <ChartContainer aria-hidden config={config} className="h-64 w-full">
      <AreaChart accessibilityLayer={false} data={data} margin={{ left: 4, right: 8, top: 8 }}>
        <defs>
          <linearGradient id={`fill-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={`var(--color-${dataKey})`} stopOpacity={0.35} />
            <stop offset="95%" stopColor={`var(--color-${dataKey})`} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickFormatter={monthLabel} tick={{ fill: AXIS_TEXT }} tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis tickFormatter={compact} tick={{ fill: AXIS_TEXT }} tickLine={false} axisLine={false} width={52} />
        <ChartTooltip content={<ChartTooltipContent labelFormatter={(value) => monthLabel(String(value))} formatter={(value) => taka(Number(value))} />} />
        <Area type="monotone" dataKey={dataKey} stroke={`var(--color-${dataKey})`} strokeWidth={2} fill={`url(#fill-${dataKey})`} />
      </AreaChart>
    </ChartContainer>
      <SrTable caption={label} rows={rows} />
    </>
  );
}

export function MonthlyCountChart({ data, dataKey, label }: { data: Record<string, number | string>[]; dataKey: string; label: string }) {
  const config = { [dataKey]: { label, color: "var(--chart-1)" } } satisfies ChartConfig;
  const rows: [string, string][] = data.map((row) => [monthLabel(String(row.month)), String(row[dataKey])]);
  return (
    <>
    <ChartContainer aria-hidden config={config} className="h-64 w-full">
      <BarChart accessibilityLayer={false} data={data} margin={{ left: 4, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickFormatter={monthLabel} tick={{ fill: AXIS_TEXT }} tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis allowDecimals={false} tick={{ fill: AXIS_TEXT }} tickLine={false} axisLine={false} width={32} />
        <ChartTooltip content={<ChartTooltipContent labelFormatter={(value) => monthLabel(String(value))} />} />
        <Bar dataKey={dataKey} fill={`var(--color-${dataKey})`} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
      <SrTable caption={label} rows={rows} />
    </>
  );
}

export function HorizontalBars({ data, dataKey, nameKey, label, suffix = "" }: { data: Record<string, number | string>[]; dataKey: string; nameKey: string; label: string; suffix?: string }) {
  const config = { [dataKey]: { label, color: "var(--chart-1)" } } satisfies ChartConfig;
  const rows: [string, string][] = data.map((row) => [String(row[nameKey]), `${row[dataKey]}${suffix}`]);
  return (
    <>
    <ChartContainer aria-hidden config={config} className="w-full" style={{ height: Math.max(160, data.length * 38) }}>
      <BarChart accessibilityLayer={false} data={data} layout="vertical" margin={{ left: 8, right: 24 }}>
        <CartesianGrid horizontal={false} />
        <XAxis type="number" hide domain={[0, "dataMax"]} />
        <YAxis type="category" dataKey={nameKey} tickLine={false} axisLine={false} width={150} tick={{ fontSize: 12, fill: AXIS_TEXT }} tickFormatter={(v: string) => (v.length > 22 ? `${v.slice(0, 21)}…` : v)} />
        <ChartTooltip content={<ChartTooltipContent formatter={(value) => `${value}${suffix}`} />} />
        <Bar dataKey={dataKey} fill={`var(--color-${dataKey})`} radius={[0, 6, 6, 0]} />
      </BarChart>
    </ChartContainer>
      <SrTable caption={label} rows={rows} />
    </>
  );
}

export function DonutChart({ data, legend = true, compact = false }: { data: { name: string; value: number }[]; legend?: boolean; compact?: boolean }) {
  const config = Object.fromEntries(data.map((d, i) => [d.name, { label: d.name, color: PIE_COLORS[i % PIE_COLORS.length] }])) satisfies ChartConfig;
  const rows: [string, string][] = data.map((row) => [row.name, String(row.value)]);
  return (
    <>
    <ChartContainer aria-hidden config={config} className={compact ? "mx-auto h-44 w-full" : "mx-auto h-64 w-full"}>
      <PieChart accessibilityLayer={false}>
        <ChartTooltip content={<ChartTooltipContent nameKey="name" hideLabel />} />
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={compact ? 46 : 55} outerRadius={compact ? 76 : 90} paddingAngle={3}>
          {data.map((entry, i) => (
            <Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
          ))}
        </Pie>
        {legend && <ChartLegend content={<ChartLegendContent nameKey="name" />} />}
      </PieChart>
    </ChartContainer>
      <SrTable caption={"Share by category"} rows={rows} />
    </>
  );
}

function pointLabel(t: string, unit: string) {
  const date = new Date(`${t}T00:00:00Z`);
  if (unit === "month") return date.toLocaleString("en-GB", { month: "short", timeZone: "UTC" });
  return date.toLocaleString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

export function TrendChart({ data, unit, label, money = false, bars = false }: { data: { t: string; v: number }[]; unit: string; label: string; money?: boolean; bars?: boolean }) {
  const config = { v: { label, color: "var(--chart-1)" } } satisfies ChartConfig;
  const rows: [string, string][] = data.map((point) => [unit === "week" ? `Week of ${pointLabel(point.t, "day")}` : pointLabel(point.t, unit), money ? taka(point.v) : String(point.v)]);
  const format = (value: number) => (money ? taka(value) : String(value));
  const tooltip = (
    <ChartTooltip
      content={
        <ChartTooltipContent
          labelFormatter={(value) => (unit === "week" ? `Week of ${pointLabel(String(value), "day")}` : pointLabel(String(value), unit))}
          formatter={(value) => (
            <span className="flex w-full justify-between gap-4">
              <span className="text-muted-foreground">{label}</span>
              <span className="font-medium">{format(Number(value))}</span>
            </span>
          )}
        />
      }
    />
  );
  const axes = (
    <>
      <CartesianGrid vertical={false} />
      <XAxis dataKey="t" tickFormatter={(value: string) => pointLabel(value, unit)} tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
      <YAxis tickFormatter={money ? compact : undefined} allowDecimals={false} tick={{ fill: AXIS_TEXT }} tickLine={false} axisLine={false} width={money ? 52 : 32} />
    </>
  );
  // a flat line on an empty axis reads like a broken chart; say plainly that nothing happened yet
  if (data.every((point) => !point.v))
    return <p className="flex h-64 items-center justify-center px-6 text-center text-sm text-muted-foreground">Nothing in this period yet.</p>;
  return (
    <>
    <ChartContainer aria-hidden config={config} className="h-64 w-full">
      {bars ? (
        <BarChart accessibilityLayer={false} data={data} margin={{ left: 4, right: 8, top: 8 }}>
          {axes}
          {tooltip}
          <Bar dataKey="v" fill="var(--color-v)" radius={[3, 3, 0, 0]} />
        </BarChart>
      ) : (
        <AreaChart accessibilityLayer={false} data={data} margin={{ left: 4, right: 8, top: 8 }}>
          <defs>
            <linearGradient id={`trend-${label.replace(/\W/g, "")}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-v)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="var(--color-v)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          {axes}
          {tooltip}
          <Area type="monotone" dataKey="v" stroke="var(--color-v)" strokeWidth={2} fill={`url(#trend-${label.replace(/\W/g, "")})`} />
        </AreaChart>
      )}
    </ChartContainer>
      <SrTable caption={label} rows={rows} />
    </>
  );
}
