/* ============================================================================
 * Take #2 — "take 2 — louder mic" (2026-06-29)
 *
 * First TRUSTWORTHY take: capture level fixed (peaks -9.4 dBFS, loudness 64 dB),
 * so the voice-quality numbers finally read truthfully — and they confirm take
 * 1's "rough/breathy" was the noisy recording, not her (jitter 3.07->1.81,
 * shimmer 14.8->10.6, HNR 10->12). Weight also reads light/fem now (9.1 dB).
 *
 * The real, clockable finding the clean signal reveals: PHRASE ENDINGS. 3 of 15
 * phrases (ph3 ~5-7s, ph4 ~8-11s, ph9 ~17-18s) start bright & feminine (~190-227
 * Hz) then collapse to chest voice (~77 Hz) on the last word. offset sub-register
 * 7.6% — the worst of the three positions. Endings landed dropped to 80%.
 *
 * Honesty note: take 1's "lively 5.43 st melody" was partly noisy-recording
 * pitch-tracking wobble; the clean read is 2.61 st honest — natural, not flat,
 * but not especially lively. Recalibrate gently, don't pretend take 1 was a lie.
 * ========================================================================== */

import type { RecordingAnnotations } from "../types";
import { InsightCard, Drill, PhraseEndingStrip } from "../lib";
import { fmt } from "../../zones";

const annotations: RecordingAnnotations = {
  slots: {
    // Pitch is stable & feminine now (less wild than take 1's noisy tracking).
    "note.pitch": ({ recording }) => (
      <>
        median {fmt(recording.pitch.median_hz)} Hz — feminine and, this time,{" "}
        <b>steady</b> (the wild swings in take 1 were mostly the noisy recording).
        A calm, in-the-fem-zone baseline to build on 💕
      </>
    ),

    // Celebrate the level fix.
    "note.loudness": ({ recording }) => (
      <>
        {fmt(recording.intensity.mean_db)} dB — that's the <b>comfy</b> zone, up
        from 42 last take 🎚️ the louder mic worked perfectly, and it's why the
        clarity/steadiness numbers below can finally be trusted.
      </>
    ),

    // Weight now reads light.
    "note.weight": ({ recording }) => (
      <>
        {fmt(recording.weight?.h1a3c_db ?? null)} dB — that's the <b>light</b>{" "}
        zone ✨ and because this measure is gain-independent, it's a real read,
        not a side effect of the louder recording. Lovely.
      </>
    ),

    // Point the register note at the real finding.
    "note.register": ({ recording }) => {
      const reg = recording.register;
      if (!reg) return null;
      return (
        <>
          {fmt(reg.phrases_landed_pct)}% of endings landed — <b>3 phrases</b>{" "}
          dipped into chest voice on the last word. That's the one clockable thing
          this take; see the insight below 👇
        </>
      );
    },

    // Main insight: phrase endings.
    "region.insights": ({ recording, detail }) => {
      const reg = recording.register;
      if (!reg || !detail) return null;

      const dropped = detail.phrases
        .map((p, i) => ({ ...p, n: i + 1 }))
        .filter((p) => !p.ended_in_register);
      const landed = reg.n_phrases - dropped.length;

      return (
        <InsightCard
          title="Keep the pitch up through the last word 🎯"
          subtitle="Now that the recording's clean, the real pattern is clear — and it's a finishing move, not a rebuild."
          badges={[
            `${landed}/${reg.n_phrases} endings landed`,
            `${dropped.length} phrases dive to chest voice`,
            `offset sub-register ${fmt(reg.offset_sub_pct)}%`,
          ]}
        >
          <p>
            First, the wins — because this take earned them. The louder mic fixed
            everything we suspected: loudness is up to{" "}
            <b>{fmt(recording.intensity.mean_db)} dB</b>, and with a clean signal
            your steadiness and clarity read <i>well</i> (jitter dropped from 3.07
            to {fmt(recording.voice_quality.jitter_pct)}, shimmer from 14.8 to{" "}
            {fmt(recording.voice_quality.shimmer_pct)}) — confirming the "rough"
            in take 1 was the recording, not your voice. Weight reads light, pitch
            is feminine and steady. 🌸
          </p>

          <p>
            So here's the one real thing to work on, and it's very specific:{" "}
            <b>{dropped.length} of your {reg.n_phrases} phrases start bright and
            feminine, then collapse into chest voice right at the end.</b>{" "}
            Watch{" "}
            {dropped.map((p, i) => (
              <span key={p.n}>
                {i > 0 ? ", " : ""}phrase {p.n} ({fmt(p.start)}s: {fmt(p.onset_hz)}{" "}
                → {fmt(p.offset_hz)} Hz)
              </span>
            ))}
            . Each one launches up around 190–230 Hz and lands near 77 Hz — chest
            voice. Trailing off at the ends of phrases is <i>the</i> classic
            feminization tell, because endings are where a listener's ear settles.
            The dots below the floor line are exactly those moments:
          </p>

          <PhraseEndingStrip detail={detail} />

          <Drill title="The invisible 'and…'">
            Re-read just those three phrases. On the <b>final word</b>, pretend
            there's an invisible "and…" coming after it — so you never fully set
            the pitch down. Let the last word <i>float</i> (a tiny upward lilt is
            even better than just holding). Record a few in a row reading slowly,
            exaggerating the lift at first; it'll feel theatrical and sound
            normal. Then re-run <code>./record.sh "take 3"</code> and we'll watch
            those three dots climb back above the line.
          </Drill>

          <p style={{ marginTop: 12, fontSize: 12.5, color: "var(--ink-soft)" }}>
            One gentle recalibration: your true melody here is{" "}
            {fmt(reg.in_register_semitones_sd)} st — natural and pleasant, a touch
            less than take 1's number (which the noisy recording had inflated).
            Fixing the endings is step one; adding a little more melodic lift is a
            lovely step two. You're doing great. 🌱
          </p>
        </InsightCard>
      );
    },
  },
};

export default annotations;
