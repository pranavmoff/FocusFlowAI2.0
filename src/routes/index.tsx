import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Brain,
  FileBarChart2,
  Target,
  Zap,
  LineChart,
  MessageSquare,
  Shield,
  Lock,
  Download,
  ArrowRight,
  CheckCircle2,
  Sun,
  Moon,
} from "lucide-react";
import { CANONICAL_SITE_URL } from "@/lib/site-url";
import { useTheme } from "@/hooks/use-theme";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FocusFlow AI | Productivity Intelligence Platform" },
      {
        name: "description",
        content:
          "Log daily activities, track focus scores, build your Productivity DNA, and review progress with grounded AI coaching.",
      },
      { property: "og:title", content: "FocusFlow AI | Productivity Intelligence Platform" },
      {
        property: "og:description",
        content: "Structured daily tracking, transparent focus scoring, and grounded AI coaching.",
      },
      { property: "og:url", content: CANONICAL_SITE_URL },
      { property: "og:image", content: `${CANONICAL_SITE_URL}/og-image.png` },
      { name: "twitter:image", content: `${CANONICAL_SITE_URL}/og-image.png` },
    ],
    links: [{ rel: "canonical", href: CANONICAL_SITE_URL }],
  }),
  component: Landing,
});

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return reduced;
}

function useCountUp(target: number, durationMs = 900, disabled = false): number {
  const [value, setValue] = useState(target);
  useEffect(() => {
    if (disabled || typeof window === "undefined") {
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    setValue(0);
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs, disabled]);
  return value;
}

function Reveal({
  children,
  className = "",
  delayMs = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduced]);

  return (
    <div
      ref={ref}
      style={reduced ? undefined : { transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

const FEATURES = [
  {
    icon: Zap,
    title: "Fast daily logging",
    desc: "Record activity name, duration, and date with automatic 24-hour validation. Saving works instantly without waiting on AI.",
  },
  {
    icon: Brain,
    title: "Productivity DNA",
    desc: "A behavioral profile built from your actual patterns after 7 active days, with monthly archetype history.",
  },
  {
    icon: LineChart,
    title: "FocusFlow Score",
    desc: "A transparent metric combining productive hours, consistency, focus ratio, habit adherence, and wellness.",
  },
  {
    icon: Target,
    title: "Goals, tasks & streaks",
    desc: "Goals calculate progress from matching logs alongside scheduled habit check-ins and prioritized subtasks.",
  },
  {
    icon: MessageSquare,
    title: "AI Coach",
    desc: "Streaming mentorship grounded in your last 30 days of logged hours, distractions, and score breakdown.",
  },
  {
    icon: FileBarChart2,
    title: "Reports & Wrapped",
    desc: "Weekly, monthly, quarterly, and annual summaries exportable directly as PNG share cards and PDFs.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Log your day in seconds",
    desc: "Capture deep work, learning, fitness, wellness, tasks, and habits in one workflow with built-in daily time limits.",
  },
  {
    step: "02",
    title: "Measure consistency automatically",
    desc: "FocusFlow computes your FocusFlow Score, calendar heatmaps, and goal progress using your local timezone.",
  },
  {
    step: "03",
    title: "Unlock deeper analysis",
    desc: "Reach 7 active days for Productivity DNA, 21 days for Growth Simulator projections, and 30 days for FocusFlow Wrapped.",
  },
];

const SCREENSHOTS = [
  {
    src: "/screenshots/dashboard.png",
    alt: "FocusFlow AI Dashboard displaying the FocusFlow Score, category breakdown, and 14-day trend",
    title: "Workspace Dashboard",
    caption: "Review your FocusFlow Score, active streak, and category balance in one view.",
  },
  {
    src: "/screenshots/ai-coach.png",
    alt: "FocusFlow AI Coach providing data-grounded recommendations",
    title: "Data-Grounded AI Coach",
    caption: "Ask specific questions about dips, distractions, or scheduling using real logs.",
  },
  {
    src: "/screenshots/reports.png",
    alt: "FocusFlow AI Reports showing activity distributions and weekly performance",
    title: "Structured Reports",
    caption: "Inspect weekly, monthly, quarterly, and annual distributions with clean charts.",
  },
];

type LegalDialog = "privacy" | "terms" | "contact" | null;

function Landing() {
  const reducedMotion = usePrefersReducedMotion();
  const sampleScore = useCountUp(82, 950, reducedMotion);
  const [legalDialog, setLegalDialog] = useState<LegalDialog>(null);
  const { theme, toggle } = useTheme();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-divider bg-background/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3.5 sm:px-6 sm:py-4">
          <Link to="/" className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-lg border border-primary/35 bg-violet-deep/80 text-accent shadow-glow sm:h-9 sm:w-9 sm:rounded-xl">
              <Brain className="h-4 w-4 sm:h-4.5 sm:w-4.5" aria-hidden="true" />
            </div>
            <span className="whitespace-nowrap font-display text-base font-semibold tracking-tight text-foreground sm:text-lg">
              FocusFlow<span className="text-primary"> AI</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="flex shrink-0 items-center gap-2 sm:gap-4">
            <a
              href="#features"
              className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground md:inline"
            >
              Features
            </a>
            <a
              href="#how"
              className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground md:inline"
            >
              How it works
            </a>
            <a
              href="#screenshots"
              className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground md:inline"
            >
              Screenshots
            </a>
            <a
              href="#privacy"
              className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground md:inline"
            >
              Privacy
            </a>
            <button
              type="button"
              onClick={toggle}
              aria-label="Toggle theme"
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:border-primary/45 hover:text-foreground"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/auth"
              className="whitespace-nowrap text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-sm"
            >
              Sign in
            </Link>
            <Link
              to="/auth"
              className="whitespace-nowrap rounded-lg bg-gradient-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-glow transition hover:opacity-95 sm:px-4 sm:py-2 sm:text-sm"
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main id="main-content">
        {/* Hero */}
        <section className="mx-auto max-w-5xl px-6 pt-16 pb-20 text-center">
          <div className="motion-safe:animate-fade-up mx-auto inline-flex min-h-7 items-center gap-2 rounded-md border border-border bg-background-secondary px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
            Personal Productivity Intelligence
          </div>
          <h1
            className="motion-safe:animate-fade-up mt-6 font-display text-5xl font-semibold leading-[1.06] tracking-tight text-foreground md:text-7xl"
            style={{ animationDelay: "70ms" }}
          >
            Your day, decoded into <span className="text-primary">focus</span>.
          </h1>
          <p
            className="motion-safe:animate-fade-up mx-auto mt-6 max-w-2xl text-base leading-relaxed text-foreground-secondary md:text-lg"
            style={{ animationDelay: "140ms" }}
          >
            Log daily sessions in seconds. FocusFlow AI computes your focus score, maps your
            Productivity DNA, models routine changes, and connects your habits to a clear timeline.
          </p>
          <div
            className="motion-safe:animate-fade-up mt-10 flex flex-wrap items-center justify-center gap-3"
            style={{ animationDelay: "210ms" }}
          >
            <Link
              to="/auth"
              className="group inline-flex items-center gap-1.5 rounded-lg bg-gradient-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-glow transition hover:opacity-95"
            >
              Start your first day
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <a
              href="#how"
              className="rounded-lg border border-border bg-surface px-6 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary/45 hover:bg-surface-strong"
            >
              How it works
            </a>
          </div>

          <div
            className="motion-safe:animate-fade-up relative mx-auto mt-16 max-w-4xl"
            style={{ animationDelay: "280ms" }}
          >
            <div className="glass-strong relative rounded-2xl p-6 text-left">
              <div className="mb-4 flex items-center justify-between border-b border-divider pb-3">
                <span className="text-xs font-medium text-foreground-secondary">
                  Workspace Preview
                </span>
                <span className="rounded-md border border-border bg-background-secondary px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Sample Data
                </span>
              </div>
              <div className="grid min-h-[220px] gap-4 md:grid-cols-3">
                <div className="min-h-[108px] md:col-span-1">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    FocusFlow Score
                  </p>
                  <p className="mt-2 font-display text-6xl font-semibold tabular-nums text-accent">
                    {sampleScore}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">Illustrative weekly preview</p>
                </div>
                <Stat label="Deep Work" value="6.4h" />
                <Stat label="Distractions" value="38m" tone="warn" />
                <Stat label="Learning" value="4.2h" />
                <Stat label="Fitness" value="2.0h" />
                <Stat label="Streak" value="11 days" tone="primary" />
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-24">
          <Reveal>
            <div className="text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-primary">
                Capabilities
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-foreground">
                One workspace for tracked effort and analysis
              </h2>
            </div>
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {FEATURES.map((item, idx) => (
              <Reveal key={item.title} delayMs={idx * 70}>
                <Feature icon={item.icon} title={item.title} desc={item.desc} />
              </Reveal>
            ))}
          </div>
        </section>

        {/* Step-by-step How it works */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-24">
          <Reveal>
            <div className="text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-primary">
                Workflow
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-foreground">
                From daily logs to clear patterns
              </h2>
            </div>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, idx) => (
              <Reveal key={s.step} delayMs={idx * 90}>
                <div className="glass h-full rounded-xl p-6 transition-colors hover:border-primary/45">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface-strong font-mono text-xs font-medium text-primary">
                    {s.step}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Genuine Application Screenshots */}
        <section id="screenshots" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-24">
          <Reveal>
            <div className="text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-primary">
                Inside the App
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-foreground">
                Designed for calm, deliberate work
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-foreground-secondary">
                Product views captured from the FocusFlow AI workspace.
              </p>
            </div>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {SCREENSHOTS.map((shot, idx) => (
              <Reveal key={shot.src} delayMs={idx * 90}>
                <figure className="glass overflow-hidden rounded-xl transition-colors hover:border-primary/45">
                  <div className="aspect-video w-full overflow-hidden border-b border-divider bg-background-secondary">
                    <img
                      src={shot.src}
                      alt={shot.alt}
                      width={1280}
                      height={720}
                      loading="lazy"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <figcaption className="p-5">
                    <h3 className="font-display text-base font-semibold text-foreground">
                      {shot.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-foreground-secondary">
                      {shot.caption}
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Data & Privacy */}
        <section id="privacy" className="mx-auto max-w-5xl scroll-mt-20 px-6 pb-24">
          <Reveal>
            <div className="glass-strong rounded-2xl p-8 md:p-10">
              <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                <div className="max-w-xl space-y-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-primary">
                    Privacy &amp; Data Handling
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-foreground md:text-3xl">
                    Your records remain under your control
                  </h2>
                  <p className="text-sm leading-relaxed text-foreground-secondary">
                    FocusFlow AI enforces database-level Row Level Security on every table, encrypts
                    emotional reflection notes on the server before storage, and never sells or
                    shares personal logs with third-party advertisers.
                  </p>
                </div>
                <ul className="space-y-3 text-sm text-foreground">
                  <li className="flex items-start gap-2.5">
                    <Shield className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>Per-user Supabase RLS isolation across all tables</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>Server-encrypted journal reflections</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Download className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>Full JSON export &amp; account deletion in Settings</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>All scores derived strictly from your logged data</span>
                  </li>
                </ul>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Closing CTA */}
        <section className="mx-auto max-w-4xl px-6 pb-24 text-center">
          <Reveal>
            <div className="glass rounded-2xl border-primary/25 p-10">
              <h2 className="font-display text-3xl font-semibold text-foreground md:text-4xl">
                See what your hours actually add up to.
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-foreground-secondary">
                Record your first activity in under 15 seconds and establish your baseline FocusFlow
                Score.
              </p>
              <div className="mt-7">
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-primary px-7 py-3 text-sm font-medium text-primary-foreground shadow-glow transition hover:opacity-95"
                >
                  Create your workspace
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-divider py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-xs text-muted-foreground sm:flex-row">
          <p>Developed by Pranav M · FocusFlow AI 2.0</p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setLegalDialog("privacy")}
              className="cursor-pointer transition-colors hover:text-foreground"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalDialog("terms")}
              className="cursor-pointer transition-colors hover:text-foreground"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => setLegalDialog("contact")}
              className="cursor-pointer transition-colors hover:text-foreground"
            >
              Contact
            </button>
          </div>
        </div>
      </footer>

      <Dialog open={legalDialog !== null} onOpenChange={(open) => !open && setLegalDialog(null)}>
        <DialogContent>
          {legalDialog === "privacy" && (
            <>
              <DialogHeader>
                <DialogTitle>Privacy Policy</DialogTitle>
                <DialogDescription>
                  How FocusFlow AI handles your personal records
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-sm leading-relaxed text-foreground-secondary">
                <p>
                  All activity logs, tasks, habits, goals, emotional reflections, and AI-generated
                  stories are stored in PostgreSQL with Supabase Row Level Security scoped strictly
                  to your authenticated user ID.
                </p>
                <p>
                  Emotional reflection notes are encrypted server-side before storage. When you use
                  AI features (Coach, DNA, Life Story, Timeline, Reports), only the minimum
                  aggregated summary or relevant entries are sent to the configured AI provider to
                  generate your response.
                </p>
                <p>
                  You can export your complete dataset as JSON or permanently delete your account
                  and all associated records at any time from Settings &amp; Profile.
                </p>
              </div>
            </>
          )}
          {legalDialog === "terms" && (
            <>
              <DialogHeader>
                <DialogTitle>Terms of Service</DialogTitle>
                <DialogDescription>FocusFlow AI usage guidelines</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-sm leading-relaxed text-foreground-secondary">
                <p>
                  FocusFlow AI is a personal productivity analytics and reflection tool. Insights,
                  scores, and AI coaching responses are informational and do not constitute medical,
                  psychological, or financial advice.
                </p>
                <p>
                  You retain ownership of all entries you log. By using the service, you agree not
                  to abuse automated endpoints or attempt unauthorized access to other accounts.
                </p>
              </div>
            </>
          )}
          {legalDialog === "contact" && (
            <>
              <DialogHeader>
                <DialogTitle>Contact &amp; Support</DialogTitle>
                <DialogDescription>FocusFlow AI project details</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-sm leading-relaxed text-foreground-secondary">
                <p>FocusFlow AI is built and maintained by Pranav M.</p>
                <p>
                  For bug reports, feature feedback, or account inquiries, visit the project
                  repository at{" "}
                  <a
                    href="https://github.com/pranavmoff/FocusFlowAI2.0"
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary underline underline-offset-2"
                  >
                    github.com/pranavmoff/FocusFlowAI2.0
                  </a>
                  .
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "warn" | "primary" }) {
  const cls =
    tone === "warn" ? "text-warning" : tone === "primary" ? "text-accent" : "text-foreground";
  return (
    <div className="min-h-[104px] rounded-xl border border-divider bg-background-secondary p-4 transition-colors hover:border-primary/35">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </p>
      <p className={`mt-2 font-display text-2xl font-semibold tabular-nums ${cls}`}>{value}</p>
    </div>
  );
}

function Feature({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) {
  return (
    <div className="glass group h-full rounded-xl p-6 transition-colors hover:border-primary/45">
      <div className="grid h-10 w-10 place-items-center rounded-lg border border-primary/25 bg-surface-strong text-primary transition-colors group-hover:border-primary/50 group-hover:text-accent">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-foreground-secondary">{desc}</p>
    </div>
  );
}
