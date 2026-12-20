import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addEmotionEntry,
  listEmotionEntries,
  getEmotionAnalytics,
  decryptEmotionNote,
  deleteEmotionEntry,
} from "@/lib/emotions.functions";
import { Loader2, Lock, Trash2, Heart } from "lucide-react";
import { toast } from "sonner";
import { formatDateTime } from "@/lib/format";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/emotions")({
  head: () => ({ meta: [{ title: "Emotions | FocusFlow AI" }] }),
  component: EmotionsPage,
});

const EMOTIONS = [
  {
    key: "happy",
    emoji: "😀",
    label: "Happy",
    bg: "bg-surface",
    border: "border-border hover:border-warning/60",
    card: "from-[#3a2d4c] to-[#262033]",
  },
  {
    key: "calm",
    emoji: "😌",
    label: "Calm",
    bg: "bg-surface",
    border: "border-border hover:border-primary/60",
    card: "from-[#2d2540] to-[#1c1727]",
  },
  {
    key: "excited",
    emoji: "🤩",
    label: "Excited",
    bg: "bg-surface",
    border: "border-border hover:border-accent/60",
    card: "from-[#3b2c4e] to-[#262033]",
  },
  {
    key: "sad",
    emoji: "😔",
    label: "Sad",
    bg: "bg-surface",
    border: "border-border hover:border-lavender-muted/70",
    card: "from-[#2a2236] to-[#171321]",
  },
  {
    key: "angry",
    emoji: "😡",
    label: "Angry",
    bg: "bg-surface",
    border: "border-border hover:border-destructive/60",
    card: "from-[#3f2532] to-[#261a24]",
  },
  {
    key: "anxious",
    emoji: "😰",
    label: "Anxious",
    bg: "bg-surface",
    border: "border-border hover:border-info/60",
    card: "from-[#28243a] to-[#1c1727]",
  },
  {
    key: "tired",
    emoji: "😴",
    label: "Tired",
    bg: "bg-surface",
    border: "border-border hover:border-muted-foreground/60",
    card: "from-[#26212f] to-[#171321]",
  },
  {
    key: "frustrated",
    emoji: "😞",
    label: "Frustrated",
    bg: "bg-surface",
    border: "border-border hover:border-destructive/60",
    card: "from-[#3a2634] to-[#221926]",
  },
  {
    key: "grateful",
    emoji: "❤️",
    label: "Grateful",
    bg: "bg-surface",
    border: "border-border hover:border-accent/60",
    card: "from-[#3c2b48] to-[#262033]",
  },
  {
    key: "confident",
    emoji: "😎",
    label: "Confident",
    bg: "bg-surface",
    border: "border-border hover:border-primary/60",
    card: "from-[#342848] to-[#221b30]",
  },
] as const;

function EmotionsPage() {
  const qc = useQueryClient();
  const listFn = useServerFn(listEmotionEntries);
  const analyticsFn = useServerFn(getEmotionAnalytics);
  const addFn = useServerFn(addEmotionEntry);
  const decryptFn = useServerFn(decryptEmotionNote);
  const delFn = useServerFn(deleteEmotionEntry);
  const list = useQuery({ queryKey: ["emotions"], queryFn: () => listFn({}) });
  const analytics = useQuery({ queryKey: ["emotion-analytics"], queryFn: () => analyticsFn({}) });

  const [active, setActive] = useState<(typeof EMOTIONS)[number] | null>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [reading, setReading] = useState<{ id: string; emotion: string; note: string } | null>(
    null,
  );
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function refresh() {
    await qc.invalidateQueries();
  }

  async function save() {
    if (!active || saving) return;
    setSaving(true);
    try {
      await addFn({ data: { emotion: active.key, note: note.trim() } });
      toast.success("Emotion reflection saved");
      setActive(null);
      setNote("");
      await refresh();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to save reflection");
    } finally {
      setSaving(false);
    }
  }

  async function openNote(id: string, emotion: string) {
    try {
      const r = await decryptFn({ data: { id } });
      setReading({ id, emotion, note: r.note });
    } catch {
      toast.error("Could not open encrypted note");
    }
  }

  async function confirmRemove() {
    if (!pendingDeleteId || deleting) return;
    setDeleting(true);
    try {
      await delFn({ data: { id: pendingDeleteId } });
      toast.success("Reflection deleted");
      if (reading?.id === pendingDeleteId) setReading(null);
      setPendingDeleteId(null);
      await refresh();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Could not delete reflection");
    } finally {
      setDeleting(false);
    }
  }

  const a = analytics.data;
  const dist = a?.distribution ?? {};
  const totalDist = Object.values(dist).reduce((s: number, n: any) => s + n, 0) || 1;

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-24">
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Private journal</p>
        <h1 className="font-display text-3xl font-semibold">Emotion Dumper</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tap how you feel. Add a note if you want.
        </p>
      </div>

      <div className="glass rounded-xl border border-primary/25 bg-surface-strong/60 p-4">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-foreground-secondary">
            Your journal entries are private and encrypted. FocusFlow AI does not analyze or store
            the content of your notes for productivity scoring.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {EMOTIONS.map((em) => (
          <button
            key={em.key}
            type="button"
            onClick={() => {
              setActive(em);
              setNote("");
            }}
            className={`group flex cursor-pointer flex-col items-center gap-2 rounded-xl border ${em.border} ${em.bg} p-4 shadow-xs transition hover:bg-surface-strong`}
          >
            <span className="text-3xl" aria-hidden="true">
              {em.emoji}
            </span>
            <span className="text-xs font-medium text-foreground">{em.label}</span>
          </button>
        ))}
      </div>

      {/* Recent */}
      <section>
        <h2 className="font-display text-xl">Recent entries</h2>
        <div className="mt-3 space-y-2">
          {list.isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
          {!list.isLoading && (list.data?.items.length ?? 0) === 0 && (
            <div className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
              <Heart className="mx-auto h-6 w-6 text-primary" />
              <p className="mt-2 font-medium text-foreground">No emotional check-ins yet</p>
              <p className="mt-1 text-xs">
                Tap any emotion card above to capture how you&apos;re feeling right now.
              </p>
            </div>
          )}
          {(list.data?.items ?? []).slice(0, 20).map((e: any) => {
            const meta = EMOTIONS.find((m) => m.key === e.emotion);
            return (
              <div
                key={e.id}
                className="glass flex items-center justify-between gap-3 rounded-xl p-3"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{meta?.emoji}</span>
                  <div>
                    <p className="text-sm font-medium capitalize">{e.emotion}</p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(e.created_at)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {e.has_note && (
                    <button
                      type="button"
                      onClick={() => openNote(e.id, e.emotion)}
                      className="rounded-full border border-border px-3 py-1 text-xs transition hover:bg-surface"
                    >
                      Open note
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPendingDeleteId(e.id)}
                    aria-label={`Delete ${e.emotion} entry`}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Analytics */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="glass rounded-2xl p-5">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Mood distribution (90d)
          </p>
          <div className="mt-3 space-y-2">
            {EMOTIONS.map((em) => {
              const n = dist[em.key] ?? 0;
              const pct = Math.round((n / totalDist) * 100);
              return (
                <div key={em.key} className="flex items-center gap-2 text-xs">
                  <span className="w-6">{em.emoji}</span>
                  <span className="w-20 capitalize text-muted-foreground">{em.label}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface/60">
                    <div className="h-full bg-gradient-primary" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-10 text-right tabular-nums">{n}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="glass space-y-3 rounded-2xl p-5">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Most common</p>
            <p className="mt-1 font-display text-2xl capitalize">{a?.mostCommon ?? "—"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">
              Best day of week
            </p>
            <p className="mt-1 font-display text-2xl">{a?.bestDay ?? "—"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Reflection</p>
            <p className="mt-1 text-sm">{a?.reflection ?? ""}</p>
          </div>
        </div>
      </section>

      {/* Note modal */}
      <Dialog open={Boolean(active)} onOpenChange={(open) => !open && !saving && setActive(null)}>
        <DialogContent
          className={`max-w-md rounded-2xl border border-border bg-gradient-to-br ${active?.card ?? ""} text-[#F4EFFB] shadow-2xl`}
        >
          <DialogHeader className="items-center text-center sm:text-center">
            <span className="text-5xl" aria-hidden="true">
              {active?.emoji}
            </span>
            <DialogTitle className="font-display text-xl font-semibold text-[#F4EFFB]">
              {active?.label}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#B9AEC9]">
              Private and server-encrypted reflection note
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="emotion-note-input" className="text-xs font-medium text-[#B9AEC9]">
              Reflection note (optional)
            </Label>
            <textarea
              id="emotion-note-input"
              name="emotionNote"
              autoFocus
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={2000}
              placeholder="Why do you feel this way? (optional, private and encrypted)"
              className="h-32 w-full resize-y rounded-xl border border-[#342C40] bg-[#100D18]/75 p-3 text-sm text-[#F4EFFB] placeholder:text-[#898093] focus:border-[#9B83B9] focus:outline-none focus:ring-2 focus:ring-[#9B83B9]/50"
            />
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => setActive(null)}
              disabled={saving}
              className="flex-1 cursor-pointer rounded-lg border border-[#342C40] bg-[#1C1727]/80 py-2 text-sm font-medium text-[#F4EFFB] transition hover:bg-[#30253F]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="flex-1 cursor-pointer rounded-lg bg-[#9B83B9] py-2 text-sm font-medium text-[#100D18] transition hover:bg-[#C3A9D9] disabled:opacity-60"
            >
              {saving ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "Save"}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(reading)} onOpenChange={(open) => !open && setReading(null)}>
        <DialogContent className="max-w-md rounded-3xl">
          <DialogHeader>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Your note</p>
            <DialogTitle className="font-display text-lg capitalize">
              {reading?.emotion ?? ""}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Decrypted emotional reflection note
            </DialogDescription>
          </DialogHeader>
          <p className="whitespace-pre-wrap text-sm">
            {reading?.note || <span className="text-muted-foreground">(empty)</span>}
          </p>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(pendingDeleteId)}
        onOpenChange={(isOpen) => !isOpen && setPendingDeleteId(null)}
        title="Delete emotional reflection?"
        description="This permanently removes this mood entry and any encrypted journal note attached to it."
        confirmLabel="Delete entry"
        busy={deleting}
        onConfirm={confirmRemove}
      />
    </div>
  );
}
