import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { generateReport } from "@/lib/reports.functions";
import { useRef, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import {
  Sparkles,
  Loader2,
  Lightbulb,
  Activity,
  TrendingUp,
  TrendingDown,
  Clock,
  Target,
  RefreshCw,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadElementAsPdf, reportFilename } from "@/lib/downloads";
import { getBrowserTimeZone } from "@/lib/date-utils";
import { formatCount, formatDuration } from "@/lib/format";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/insights")({
  head: () => ({ meta: [{ title: "Reports | FocusFlow AI" }] }),
  component: ReportsPage,
});

type Period = "weekly" | "monthly" | "yearly";

const CATEGORY_COLORS: Record<string, string> = {
  learning: "var(--chart-1)",
  work: "var(--chart-2)",
  fitness: "var(--chart-3)",
  wellness: "var(--info)",
  entertainment: "var(--chart-4)",
  personal: "var(--chart-neutral)",
  social: "var(--lavender-muted)",
  sleep: "var(--violet-deep)",
  other: "var(--muted-foreground)",
};

function ReportsPage() {
  const gen = useServerFn(generateReport);
  const [period, setPeriod] = useState<Period>("weekly");
  const reportRef = useRef<HTMLDivElement>(null);
  const tz = getBrowserTimeZone();
  const q = useQuery({
    queryKey: ["report", period, tz],
    queryFn: () => gen({ data: { period, timezone: tz } }),
    staleTime: 60_000,
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">AI Reports</p>
          <h1 className="font-display text-3xl font-semibold">Productivity intelligence</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Weekly, monthly, and yearly breakdowns generated from your activity.
          </p>
        </div>
        <div className="flex gap-2">
          {q.data && (
            <Button
              variant="outline"
              onClick={() =>
                reportRef.current && downloadElementAsPdf(reportRef.current, reportFilename(period))
              }
            >
              <Download className="mr-2 h-4 w-4" /> PDF
            </Button>
          )}
          <button
            type="button"
            onClick={() => {
              q.refetch()
                .then((res) => {
                  if (res.error) {
                    toast.error("Couldn't regenerate report. Please try again.");
                  } else {
                    toast.success(`Regenerated ${period} report`);
                  }
                })
                .catch(() => toast.error("Couldn't regenerate report. Please try again."));
            }}
            disabled={q.isFetching}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow transition hover:opacity-95 disabled:opacity-50"
          >
            {q.isFetching ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Regenerate
          </button>
        </div>
      </div>

      <div className="glass inline-flex rounded-lg p-1">
        {(["weekly", "monthly", "yearly"] as Period[]).map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={period === p}
            onClick={() => setPeriod(p)}
            className={`cursor-pointer rounded-md px-5 py-2 text-sm font-medium capitalize transition ${
              period === p
                ? "bg-surface-strong text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {q.isLoading && (
        <div className="glass rounded-3xl p-12 text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">
            FocusFlow is analyzing your {period} data…
          </p>
        </div>
      )}

      {q.error && (
        <div className="glass rounded-3xl p-8 text-center">
          <p className="text-destructive">Couldn't generate the report.</p>
          <button
            type="button"
            onClick={() => q.refetch()}
            className="mt-4 rounded-full border border-border px-4 py-2 text-sm"
          >
            Try again
          </button>
        </div>
      )}

      {q.data && (
        <div ref={reportRef} className="space-y-6">
          <ReportView data={q.data} period={period} />
        </div>
      )}
    </div>
  );
}

function ReportView({ data, period }: { data: any; period: Period }) {
  const { totals, byCategory, topActivities, series, narrative, range } = data;
  const pieData = byCategory.filter((c: any) => c.hours > 0);
  const prodSplit = [
    { name: "Productive", value: totals.productiveHours, color: "var(--chart-1)" },
    { name: "Unproductive", value: totals.unproductiveHours, color: "var(--chart-5)" },
    { name: "Neutral", value: totals.neutralHours, color: "var(--chart-neutral)" },
  ].filter((d) => d.value > 0);
  const nonZeroSeriesDays = series.filter(
    (s: any) => s.productive > 0 || s.unproductive > 0,
  ).length;
  const hasSeriesData = totals.entries > 0 && nonZeroSeriesDays > 0;

  return (
    <>
      <div className="glass-strong relative overflow-hidden rounded-2xl p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-lg border border-primary/25 bg-surface-strong p-2 text-primary">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-primary">
              AI {period} report
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-foreground">
              {narrative.headline}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">
              {narrative.summary}
            </p>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              {range.startLabel} → {range.endLabel}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          icon={Target}
          label="Productivity"
          value={`${totals.productivityPct}%`}
          accent="primary"
          sub={`${totals.productiveHours}h productive`}
        />
        <Stat
          icon={Clock}
          label="Total tracked"
          value={`${totals.totalHours}h`}
          sub={formatCount(totals.entries, "entry", "entries")}
        />
        <Stat
          icon={TrendingUp}
          label="Productive"
          value={`${totals.productiveHours}h`}
          accent="success"
        />
        <Stat
          icon={TrendingDown}
          label="Unproductive"
          value={`${totals.unproductiveHours}h`}
          accent="destructive"
        />
      </div>

      <div className="glass min-w-0 overflow-hidden rounded-3xl p-5">
        <h3 className="font-display text-lg">Productive vs unproductive</h3>
        <p className="text-xs text-muted-foreground">
          {period === "weekly"
            ? "Hours per day"
            : period === "monthly"
              ? "Hours per day (last 30)"
              : "Hours per month (last 12)"}
        </p>
        <div className="mt-4 h-72 w-full min-w-0">
          {!hasSeriesData ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <AreaChart data={series} margin={{ top: 12, right: 16, left: 0, bottom: 4 }}>
                <defs>
                  <linearGradient id="gP" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.48} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gU" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-5)" stopOpacity={0.42} />
                    <stop offset="100%" stopColor="var(--chart-5)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                <XAxis
                  dataKey="label"
                  stroke="var(--chart-axis)"
                  fontSize={11}
                  minTickGap={16}
                />
                <YAxis stroke="var(--chart-axis)" fontSize={11} unit="h" width={42} />
                <Tooltip
                  contentStyle={{
                    background: "var(--chart-tooltip-bg)",
                    border: "1px solid var(--chart-tooltip-border)",
                    borderRadius: 10,
                    color: "var(--foreground)",
                  }}
                  formatter={(v: any) => `${v}h`}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="productive"
                  name="Productive"
                  stroke="var(--chart-1)"
                  fill="url(#gP)"
                  strokeWidth={2}
                  dot={{ r: nonZeroSeriesDays <= 2 ? 4 : 2.5, strokeWidth: 1.5 }}
                  activeDot={{ r: 5 }}
                />
                <Area
                  type="monotone"
                  dataKey="unproductive"
                  name="Unproductive"
                  stroke="var(--chart-5)"
                  fill="url(#gU)"
                  strokeWidth={2}
                  dot={{ r: nonZeroSeriesDays <= 2 ? 4 : 2.5, strokeWidth: 1.5 }}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass min-w-0 overflow-hidden rounded-3xl p-5">
          <h3 className="font-display text-lg">Time split</h3>
          <p className="text-xs text-muted-foreground">Productive vs unproductive vs neutral</p>
          <div className="mt-4 h-64 w-full min-w-0">
            {prodSplit.length === 0 ? (
              <Empty />
            ) : (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <PieChart>
                  <Pie
                    data={prodSplit}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={2}
                  >
                    {prodSplit.map((d, i) => (
                      <Cell key={i} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 12,
                      color: "var(--foreground)",
                    }}
                    formatter={(v: any) => `${v}h`}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="glass min-w-0 overflow-hidden rounded-3xl p-5">
          <h3 className="font-display text-lg">By category</h3>
          <p className="text-xs text-muted-foreground">Where your hours went</p>
          <div className="mt-4 h-64 w-full min-w-0">
            {pieData.length === 0 ? (
              <Empty />
            ) : (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="hours"
                    nameKey="category"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={2}
                  >
                    {pieData.map((d: any, i: number) => (
                      <Cell key={i} fill={CATEGORY_COLORS[d.category] ?? "var(--muted)"} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 12,
                      color: "var(--foreground)",
                    }}
                    formatter={(v: any) => `${v}h`}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, textTransform: "capitalize" }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="glass min-w-0 overflow-hidden rounded-3xl p-5">
        <h3 className="font-display text-lg">Top activities</h3>
        <p className="text-xs text-muted-foreground">Where your time went, ranked</p>
        <div className="mt-4 h-72 w-full min-w-0">
          {topActivities.length === 0 ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={topActivities}
                layout="vertical"
                margin={{ top: 8, right: 20, left: 8, bottom: 8 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="color-mix(in oklab, currentColor 10%, transparent)"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  unit="h"
                  allowDecimals
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  width={112}
                  tickFormatter={(v: string) => (v.length > 14 ? `${v.slice(0, 13)}…` : v)}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    color: "var(--foreground)",
                  }}
                  formatter={(_v: any, _name: any, item: any) =>
                    item?.payload?.minutes != null ? formatDuration(item.payload.minutes) : `${_v}h`
                  }
                />
                <Bar dataKey="hours" radius={[0, 6, 6, 0]} maxBarSize={32} minPointSize={4}>
                  {topActivities.map((a: any, i: number) => (
                    <Cell
                      key={i}
                      fill={a.productive ? "var(--chart-1)" : "var(--chart-5)"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <NarrativeCard icon={Activity} title="Patterns we noticed" items={narrative.patterns} />
        <NarrativeCard
          icon={Lightbulb}
          title="Recommendations"
          items={narrative.recommendations}
          accent
        />
      </div>
    </>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: any;
  label: string;
  value: string;
  sub?: string;
  accent?: "primary" | "success" | "destructive";
}) {
  const color =
    accent === "primary"
      ? "text-primary"
      : accent === "success"
        ? "text-success"
        : accent === "destructive"
          ? "text-destructive"
          : "text-foreground";
  return (
    <div className="glass rounded-2xl p-4">
      <Icon className={`h-4 w-4 ${color}`} />
      <p className="mt-2 text-[10px] uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className={`mt-1 font-display text-2xl font-semibold ${color}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

function NarrativeCard({
  icon: Icon,
  title,
  items,
  accent,
}: {
  icon: any;
  title: string;
  items: string[];
  accent?: boolean;
}) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center gap-2">
        <div
          className={`grid h-8 w-8 place-items-center rounded-lg ${accent ? "bg-gradient-primary" : "bg-surface-strong"}`}
        >
          <Icon className={`h-4 w-4 ${accent ? "text-primary-foreground" : "text-primary"}`} />
        </div>
        <h3 className="font-display">{title}</h3>
      </div>
      <ul className="mt-3 space-y-2 text-sm">
        {!items?.length ? (
          <li className="text-muted-foreground">No observations yet, log more activities.</li>
        ) : (
          items.map((t, i) => (
            <li key={i} className="rounded-lg bg-surface/50 p-3 text-muted-foreground">
              {t}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

function Empty() {
  return (
    <div className="grid h-full place-items-center text-sm text-muted-foreground">
      No data in this range.
    </div>
  );
}
