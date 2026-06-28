/* ============================================================================
 * Take #3 — "take 3" (2026-06-29)
 *
 * The endings drill PARTLY worked, and the failure pattern got more specific.
 * Take 2 crashed 3 mid-passage endings (ph3,4,9); take 3 those mostly HELD
 * (ph3 off 171, ph4 154, ph5 157, ph7 158, ph8 194) — real improvement. The 2
 * that still collapse are ph2 (3.2-7.3s, 4.1s = her single LONGEST phrase,
 * onset 189 -> offset 78) and ph10 (27.9-31.1s = the FINAL phrase, 180 -> 92).
 * So the remaining dips are breath-limited: longest breath + last breath, where
 * air support fades and pitch falls. That's the take-3 finding: chunk long
 * sentences / breathe, don't carry pitch on an empty tank.
 *
 * Also: pitch rock-stable & feminine across all 3 takes (med 175->183->184),
 * resonance brightened (F3 2689->2741, now bright zone). One watch item: weight
 * ticked back up 9.1 -> 12.2 dB (heavier) — likely a touch of pressing while
 * concentrating on endings; mention gently, not alarmingly.
 * ========================================================================== */

import type { RecordingAnnotations } from "../types";
import { InsightCard, Drill, PhraseEndingStrip } from "../lib";
import { fmt } from "../../zones";

const annotations: RecordingAnnotations = {
  slots: {
    "note.pitch": ({ recording }) => (
      <>
        median {fmt(recording.pitch.median_hz)} Hz — three takes in, your pitch is
        <b> remarkably steady</b> and sitting in the fem zone every time. That
        consistency is its own win 💕
      </>
    ),

    // Resonance brightened — celebrate.
    "note.resonance": () => (
      <>
        F3 climbed into the <b>bright</b> zone this take — resonance is leaning
        feminine alongside your pitch ✨
      </>
    ),

    // Weight ticked up — gentle watch note, not alarm.
    "note.weight": ({ recording }) => (
      <>
        {fmt(recording.weight?.h1a3c_db ?? null)} dB — a little heavier than take
        2's 9.1. You may have <i>pressed</i> a touch while concentrating on
        endings; it tends to float back down as the new habit gets automatic.
        Worth a glance, not a worry 🌱
      </>
    ),

    "note.register": ({ recording }) => {
      const reg = recording.register;
      if (!reg) return null;
      return (
        <>
          most endings held this time 🎉 the{" "}
          {reg.n_phrases -
            Math.round(((reg.phrases_landed_pct ?? 0) / 100) * reg.n_phrases)}{" "}
          that still dipped are your <b>longest</b> and <b>last</b> phrases — a
          breath thing. See the insight below 👇
        </>
      );
    },

    "region.insights": ({ recording, detail }) => {
      const reg = recording.register;
      if (!reg || !detail) return null;

      const phrases = detail.phrases.map((p, i) => ({
        ...p,
        n: i + 1,
        dur: p.end - p.start,
      }));
      const dropped = phrases.filter((p) => !p.ended_in_register);
      const landed = reg.n_phrases - dropped.length;
      const longest = phrases.reduce((a, b) => (b.dur > a.dur ? b : a));
      const isLast = (p: { n: number }) => p.n === reg.n_phrases;

      return (
        <InsightCard
          title="You fixed most of the endings — now it's a breath thing 🌬️"
          subtitle="The drill worked where you had air. The two that still drop are your longest phrase and your last one."
          badges={[
            `${landed}/${reg.n_phrases} endings landed`,
            `mid-passage endings held 🎉`,
            `pitch steady: median ${fmt(recording.pitch.median_hz)} Hz`,
          ]}
        >
          <p>
            Real progress: the mid-passage endings that dove into chest voice last
            take <b>held this time</b> — phrases 3 through 8 mostly landed up in
            register (offsets around 150–195 Hz instead of 77). The "invisible
            and…" is clearly working when you've got breath behind it. 🌸
          </p>

          <p>
            And the two that still collapse tell you exactly what's left.{" "}
            {dropped.map((p, i) => (
              <span key={p.n}>
                {i > 0 ? " And " : ""}
                <b>Phrase {p.n}</b> ({fmt(p.start)}s, {fmt(p.onset_hz)} →{" "}
                {fmt(p.offset_hz)} Hz
                {p.n === longest.n ? ", your single longest breath at " : ""}
                {p.n === longest.n ? `${fmt(p.dur)}s` : ""}
                {isLast(p) ? ", the very last phrase of the passage" : ""}).
              </span>
            ))}{" "}
            Both are spots where the <i>air runs out</i> — the longest sentence and
            the final one — and when support fades, the pitch sinks back to chest.
            It's not an ear problem anymore; it's a breath-budget problem:
          </p>

          <PhraseEndingStrip detail={detail} />

          <Drill title="Chunk the long ones, breathe the boundaries">
            For take 4, do two things: (1) <b>Break up the long sentences.</b>{" "}
            "When the sunlight strikes raindrops in the air, <i>(breath)</i> they
            act as a prism and form a rainbow." A new breath resets your support,
            so the end of the phrase rides on air instead of fumes. (2){" "}
            <b>Save a little breath for the last word</b> — especially on the final
            sentence; don't spend it all early. Same lifted ending as before, just
            with fuel behind it. Then <code>./record.sh "take 4"</code>.
          </Drill>

          <p style={{ marginTop: 12, fontSize: 12.5, color: "var(--ink-soft)" }}>
            Three takes in: feminine pitch you can now hold steady, brightening
            resonance, and endings that hold whenever you have breath. You're not
            rebuilding anything — you're tidying the last two corners. 💕
          </p>
        </InsightCard>
      );
    },
  },
};

export default annotations;
