import { PitchMonitor } from "./PitchMonitor";
import { BreathIcon, ContourIcon, SparkleIcon } from "./icons";
import { PITCH_ZONES } from "../zones";

/* The Warm-up tab: a gentle SOVTE-based routine (semi-occluded vocal tract
 * exercises) aimed at the two things emily's takes flag — a touch of
 * breathiness (clarity/HNR) and endings that fade on long phrases — plus a live
 * pitch monitor so she can hold her feminine target while doing the straw work.
 * Tone matches the dashboard: a compass, not a judge. */

interface Exercise {
  emoji: string;
  name: string;
  time: string;
  /** what to do */
  how: string;
  /** why it helps, tied to her goals */
  why: string;
}

const ROUTINE: Exercise[] = [
  {
    emoji: "🥤",
    name: "Straw phonation (the workhorse)",
    time: "~3 min",
    how: "Hum a steady tone through a drinking straw, then glide gently up and down. Finish with the straw in a cup of water, blowing soft bubbles while you voice — keep them even.",
    why: "The back-pressure coaxes your vocal folds into efficient closure, so less air leaks past — that's what turns a breathy, “weak”-sounding voice into one with ring and presence. It also teaches economical airflow, which is exactly what your long phrases need.",
  },
  {
    emoji: "💋",
    name: "Lip trills",
    time: "~2 min",
    how: "Loose lips, blow a steady “brrrr,” and ride it up and down in easy pitch glides. Then trill through one sentence of the Rainbow Passage.",
    why: "Same semi-occluded benefit with zero strain — it frees the voice and, because you carry it straight into a spoken line, the easy setup transfers to real speech.",
  },
  {
    emoji: "🎵",
    name: "Humming → open vowel",
    time: "~2 min",
    how: "Hum on a comfy note, feeling the buzz at the front of your face. Keep that buzz as you open to “mmm-ahh.”",
    why: "Trains forward, resonant placement — the bright, present quality that reads feminine alongside pitch.",
  },
  {
    emoji: "🌊",
    name: "Messa di voce (your endings fix)",
    time: "~2 min",
    how: "On one comfortable note, swell from soft → loud → soft and back, smoothly. Keep the pitch perfectly level the whole way.",
    why: "The single best support-and-control drill for your trailing endings: it teaches you to feed steady breath through a held note instead of letting it collapse.",
  },
  {
    emoji: "💨",
    name: "Steady /s/ hiss",
    time: "~1 min",
    how: "Take an easy breath and hiss a long, perfectly even “sssss” for as long as it stays smooth. Don’t squeeze at the end.",
    why: "Pure airflow control — it builds the even breath stream that keeps the end of a phrase aloft instead of running out of fuel.",
  },
  {
    emoji: "🌈",
    name: "Carry it into the passage",
    time: "~2 min",
    how: "Read a few Rainbow Passage lines “in that same easy place.” Break the long sentences with a breath — “…raindrops in the air, (breath) they act as a prism…” — and save a little air for the last word.",
    why: "Locks the warm-up into the real task, and rehearses the exact phrase-ending habit your take 3 was working on.",
  },
];

interface WarmupViewProps {
  /** her recent median pitch, shown as a marker on the monitor */
  baselineHz?: number | null;
}

export function WarmupView({ baselineHz }: WarmupViewProps) {
  return (
    <>
      <section>
        <h2 className="section-title">
          <BreathIcon /> Warm-up routine{" "}
          <span style={{ fontSize: 12, fontWeight: 400, color: "var(--ink-soft)" }}>
            · gentle exercises for breath, presence &amp; an easy voice
          </span>
        </h2>
        <p className="take-hint">
          🌬️ 5–10 min, ideally before a practice session. Do everything at your{" "}
          <b>feminine target pitch</b> — use the monitor below to stay in the zone.
        </p>
      </section>

      {/* Live pitch monitor */}
      <section>
        <h2 className="section-title">
          <ContourIcon /> Live pitch monitor{" "}
          <span style={{ fontSize: 12, fontWeight: 400, color: "var(--ink-soft)" }}>
            · hold your target while you do the straw work
          </span>
        </h2>
        <PitchMonitor
          zones={PITCH_ZONES}
          lo={100}
          hi={280}
          targetLo={165}
          baselineHz={baselineHz}
        />
        <p className="pm-note">
          Aim to keep the needle in the <b>pink</b> band (165 Hz+). For straw and
          lip trills, glide gently around your target rather than holding one dead
          note — easy and floaty beats forced. 💕
        </p>
      </section>

      {/* The routine */}
      <section>
        <h2 className="section-title">
          <SparkleIcon /> The routine
        </h2>
        <div className="warmup-grid">
          {ROUTINE.map((ex, i) => (
            <div className="warmup-card" key={i}>
              <div className="warmup-head">
                <span className="warmup-emoji" aria-hidden>
                  {ex.emoji}
                </span>
                <span className="warmup-name">{ex.name}</span>
                <span className="warmup-time">{ex.time}</span>
              </div>
              <p className="warmup-how">{ex.how}</p>
              <p className="warmup-why">
                <b>Why:</b> {ex.why}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Gentle caveats */}
      <section>
        <div className="warmup-caveat">
          <p>
            🌱 <b>Keep it easy.</b> None of this should feel tight or strained — if
            it does, back off and rest. Warm-ups are about coordination, not
            effort; pushing harder usually means <i>pressing</i>, which is the
            opposite of what we want (watch your Weight card).
          </p>
          <p style={{ marginBottom: 0 }}>
            💗 These are safe, standard self-practice exercises — but they aren’t
            medical advice. For voice feminization, a{" "}
            <b>gender-affirming voice SLP</b> is the gold standard, and worth it if
            you can. You’re doing lovely, careful work.
          </p>
        </div>
      </section>
    </>
  );
}
