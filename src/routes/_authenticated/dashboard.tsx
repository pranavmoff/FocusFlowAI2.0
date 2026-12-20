import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getDashboardData } from "@/lib/activities.functions";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { getBrowserTimeZone, shiftDateString } from "@/lib/date-utils";
import { formatDuration, formatShortDate, pluralize } from "@/lib/format";
import { DashboardSkeleton } from "@/components/PageSkeletons";
import { Progress } from "@/components/ui/progress";
import {
  Flame,
  Sparkles,
  Brain,
  Dumbbell,
  Heart,
  Tv,
  GraduationCap,
  Briefcase,
  Users,
  MoreHorizontal,
  ArrowRight,
  Lock,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard | FocusFlow AI" }] }),
  component: Dashboard,
});

function Dashboard() {
  const fetchDash = useServerFn(getDashboardData);
  const tz = getBrowserTimeZone();
  const dash = useQuery({
    queryKey: ["dashboard", tz],
    queryFn: () => fetchDash({ data: { timezone: tz } }),
  });

  if (dash.error)
    return <p className="text-destructive">Couldn't load dashboard: {dash.error.message}</p>;
  if (dash.isPending || !dash.data) return <DashboardSkeleton />;
  const d = dash.data;
  const m = d.metrics;
  const hasData = d.rows.length > 0;

  // 14-day weekly trend: total hours per day by category (net clamped >= 0)
  const todayStr = d.todayStr;
  const days: {
    date: string;
    learning: number;
    fitness: number;
    wellness: number;
    entertainment: number;
  }[] = [];
  for (let i = 13; i >= 0; i--) {
    const ds = shiftDateString(todayStr, -i);
    const rows = d.rows.filter((r) => r.activity_date === ds);
    const by = (cat: string) =>
      Math.max(
        0,
        rows.filter((r) => r.category === cat).reduce((a, r) => a + r.duration_minutes, 0),
      ) / 60;
    days.push({
      date: formatShortDate(ds),
      learning: +(by("learning") + by("work")).toFixed(2),
      fitness: +by("fitness").toFixed(2),
      wellness: +by("wellness").toFixed(2),
      entertainment: +by("entertainment").toFixed(2),
    });
  }
  const nonZeroTrendDays = days.filter(
    (day) => day.learning > 0 || day.fitness > 0 || day.wellness > 0 || day.entertainment > 0,
  ).length;

  // monthly trend: last 4 weeks, constructive hours per week
  const weeks: { label: string; hours: number }[] = [];
  for (let w = 3; w >= 0; w--) {
    const endStr = shiftDateString(todayStr, -w * 7);
    const startStr = shiftDateString(endStr, -6);
    const rows = d.rows.filter((r) => r.activity_date >= startStr && r.activity_date <= endStr);
    const hrs =
      Math.max(
        0,
        rows
          .filter((r) => ["learning", "work", "fitness", "wellness"].includes(r.category))
          .reduce((a, r) => a + r.duration_minutes, 0),
      ) / 60;
    weeks.push({ label: formatShortDate(startStr), hours: +hrs.toFixed(1) });
  }
  const hasWeeklyData = weeks.some((w) => w.hours > 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            Your week
          </p>
          <h1 className="font-display text-3xl font-semibold text-foreground">Dashboard</h1>
        </div>
        <Link
          to="/log"
          className="rounded-lg bg-gradient-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-glow transition hover:opacity-95"
        >
          + Add activity
        </Link>
      </div>

      {!hasData ? (
        <div className="space-y-6">
          <div className="glass-strong relative overflow-hidden rounded-2xl p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background-secondary px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-primary">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                  Getting started
                </span>
                <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">
                  Start by logging your first activity
                </h2>
                <p className="text-sm leading-relaxed text-foreground-secondary">
                  Rather than showing empty zero-score charts, your workspace populates once you
                  record your first session of deep work, learning, fitness, or wellness.
                </p>
              </div>
              <Link
                to="/log"
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-gradient-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-glow transition hover:opacity-95"
              >
                Log your first activity
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-divider bg-background-secondary p-4">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-primary">
                  Step 1
                </p>
                <p className="mt-1 font-medium text-foreground">Track time in under 15 seconds</p>
                <p className="mt-1 text-xs leading-relaxed text-foreground-secondary">
                  Pick a category and duration—FocusFlow validates against a 24-hour daily cap.
                </p>
              </div>
              <div className="rounded-xl border border-divider bg-background-secondary p-4">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-primary">
                  Step 2
                </p>
                <p className="mt-1 font-medium text-foreground">Set goals &amp; daily habits</p>
                <p className="mt-1 text-xs leading-relaxed text-foreground-secondary">
                  Goals calculate progress from matching logs and scheduled habits build streaks.
                </p>
                <div className="mt-3 flex gap-3 text-xs">
                  <Link to="/habits" className="text-primary underline-offset-4 hover:underline">
                    Browse habits →
                  </Link>
                  <Link to="/goals" className="text-primary underline-offset-4 hover:underline">
                    Create a goal →
                  </Link>
                </div>
              </div>
              <div className="rounded-xl border border-divider bg-background-secondary p-4">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-primary">
                  Step 3
                </p>
                <p className="mt-1 font-medium text-foreground">Use AI Coach &amp; DNA</p>
                <p className="mt-1 text-xs leading-relaxed text-foreground-secondary">
                  Once activities are logged, your FocusFlow Score and AI Coach reflect your data.
                </p>
              </div>
            </div>
          </div>

          <div className="glass rounded-2xl p-6">
            <h3 className="font-display text-lg font-semibold text-foreground">
              Feature unlock roadmap
            </h3>
            <p className="text-xs text-foreground-secondary">
              Additional analysis models activate as you accumulate tracked active days.
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {[
                {
                  title: "Productivity DNA",
                  days: 7,
                  desc: "5-axis behavioral radar & primary focus archetype.",
                },
                {
                  title: "Growth Simulator",
                  days: 21,
                  desc: "What-if routine slider modeling & projected score.",
                },
                {
                  title: "FocusFlow Wrapped",
                  days: 30,
                  desc: "Exportable monthly, quarterly & annual summary.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="space-y-2 rounded-xl border border-divider bg-background-secondary p-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">{item.title}</span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-muted-foreground">
                      <Lock className="h-3 w-3" aria-hidden="true" /> 0/{item.days} days
                    </span>
                  </div>
                  <p className="text-xs text-foreground-secondary">{item.desc}</p>
                  <Progress value={0} />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            {/* FocusFlow score hero */}
            <div className="glass-strong relative overflow-hidden rounded-2xl p-6">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                FocusFlow Score
              </p>
              <p className="mt-2 font-display text-7xl font-semibold tabular-nums text-accent">
                {m.focusFlowScore}
              </p>
              <p className="mt-1 text-xs text-foreground-secondary">
                Last 7 days · focus, consistency &amp; wellness blend
              </p>
              <div className="mt-5 flex items-center gap-2 rounded-lg border border-divider bg-background-secondary p-3">
                <Flame className="h-4 w-4 text-warning" />
                <p className="text-sm text-foreground">
                  <span className="font-mono font-semibold tabular-nums">{d.streak}</span>{" "}
                  {pluralize(d.streak, "day")} productive streak
                </p>
              </div>
            </div>

            {/* Persona */}
            <div className="glass rounded-2xl p-6">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Your persona
              </p>
              <p className="mt-2 font-display text-2xl font-semibold text-foreground">
                {d.persona.name}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">
                {d.persona.reason}
              </p>
              <Link
                to="/insights"
                className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                Open reports →
              </Link>
            </div>

            {/* Hours cards — every logged minute belongs to one of these */}
            <div className="grid grid-cols-2 gap-3">
              <HourCard icon={GraduationCap} label="Learning" min={m.learningMin} tone="primary" />
              <HourCard icon={Briefcase} label="Work" min={m.deepWorkMin} tone="primary" />
              <HourCard icon={Dumbbell} label="Fitness" min={m.fitnessMin} tone="accent" />
              <HourCard icon={Heart} label="Wellness" min={m.wellnessMin + m.sleepMin} />
              <HourCard icon={Tv} label="Entertainment" min={m.entertainmentMin} />
              <HourCard icon={Users} label="Personal" min={m.personalMin + m.socialMin} />
              <HourCard icon={MoreHorizontal} label="Other" min={m.otherMin} />
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="glass min-w-0 overflow-hidden rounded-2xl p-5">
              <h3 className="font-display text-lg font-semibold text-foreground">
                Weekly trend · last 14 days
              </h3>
              <p className="text-xs text-muted-foreground">Hours per category, per day</p>
              <div className="mt-4 h-72 w-full min-w-0">
                {nonZeroTrendDays === 0 ? (
                  <div className="grid h-full place-items-center text-sm text-muted-foreground">
                    No activity data in the last 14 days.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <AreaChart data={days} margin={{ top: 12, right: 16, left: 0, bottom: 4 }}>
                      <defs>
                        <linearGradient id="gL" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.42} />
                          <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="gFit" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.34} />
                          <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="gWell" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--chart-3)" stopOpacity={0.32} />
                          <stop offset="100%" stopColor="var(--chart-3)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="gEnt" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--chart-4)" stopOpacity={0.28} />
                          <stop offset="100%" stopColor="var(--chart-4)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                      <XAxis
                        dataKey="date"
                        stroke="var(--chart-axis)"
                        fontSize={11}
                        minTickGap={18}
                      />
                      <YAxis stroke="var(--chart-axis)" fontSize={11} unit="h" width={40} />
                      <Tooltip
                        contentStyle={{
                          background: "var(--chart-tooltip-bg)",
                          border: "1px solid var(--chart-tooltip-border)",
                          borderRadius: 10,
                          color: "var(--foreground)",
                        }}
                        formatter={(v: any) => `${v}h`}
                      />
                      <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} />
                      <Area
                        type="monotone"
                        dataKey="learning"
                        name="Learning & Work"
                        stroke="var(--chart-1)"
                        fill="url(#gL)"
                        strokeWidth={2}
                        dot={{ r: nonZeroTrendDays <= 2 ? 3.5 : 2 }}
                        activeDot={{ r: 5 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="fitness"
                        name="Fitness"
                        stroke="var(--chart-2)"
                        fill="url(#gFit)"
                        strokeWidth={2}
                        dot={{ r: nonZeroTrendDays <= 2 ? 3.5 : 2 }}
                        activeDot={{ r: 5 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="wellness"
                        name="Wellness"
                        stroke="var(--chart-3)"
                        fill="url(#gWell)"
                        strokeWidth={2}
                        dot={{ r: nonZeroTrendDays <= 2 ? 3.5 : 2 }}
                        activeDot={{ r: 5 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="entertainment"
                        name="Entertainment"
                        stroke="var(--chart-4)"
                        fill="url(#gEnt)"
                        strokeWidth={2}
                        dot={{ r: nonZeroTrendDays <= 2 ? 3.5 : 2 }}
                        activeDot={{ r: 5 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="glass min-w-0 overflow-hidden rounded-2xl p-5">
              <h3 className="font-display text-lg font-semibold text-foreground">
                Monthly trend · last 4 weeks
              </h3>
              <p className="text-xs text-muted-foreground">Constructive hours per week</p>
              <div className="mt-4 h-72 w-full min-w-0">
                {!hasWeeklyData ? (
                  <div className="grid h-full place-items-center text-sm text-muted-foreground">
                    No constructive activity data in the last 4 weeks.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <BarChart data={weeks} margin={{ top: 12, right: 16, left: 0, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                      <XAxis dataKey="label" stroke="var(--chart-axis)" fontSize={11} />
                      <YAxis stroke="var(--chart-axis)" fontSize={11} unit="h" width={40} />
                      <Tooltip
                        contentStyle={{
                          background: "var(--chart-tooltip-bg)",
                          border: "1px solid var(--chart-tooltip-border)",
                          borderRadius: 10,
                          color: "var(--foreground)",
                        }}
                        formatter={(v: any) => `${v}h`}
                      />
                      <Bar
                        dataKey="hours"
                        fill="var(--chart-1)"
                        radius={[6, 6, 0, 0]}
                        maxBarSize={48}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="rounded-lg border border-primary/25 bg-surface-strong p-2 text-primary">
                  <Brain className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">AI Reports</h3>
                  <p className="text-xs text-foreground-secondary">
                    Weekly and monthly breakdowns computed from your logged activity
                  </p>
                </div>
              </div>
              <Link
                to="/insights"
                className="rounded-lg border border-border bg-background-secondary px-4 py-2 text-sm font-medium text-foreground transition hover:border-primary/45 hover:bg-surface-strong"
              >
                Open reports
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function HourCard({
  icon: Icon,
  label,
  min,
  tone,
}: {
  icon: any;
  label: string;
  min: number;
  tone?: "primary" | "accent";
}) {
  const c =
    tone === "primary" ? "text-primary" : tone === "accent" ? "text-accent" : "text-foreground";
  return (
    <div className="glass rounded-xl p-4">
      <Icon className={`h-4 w-4 ${c}`} />
      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </p>
      <p className={`mt-1 font-display text-xl font-semibold tabular-nums ${c}`}>
        {formatDuration(min)}
      </p>
    </div>
  );
}
