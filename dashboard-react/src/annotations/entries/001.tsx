/* ============================================================================
 * Take #1 — "first take" (2026-06-29)
 *
 * The headline isn't a voice problem at all: the *capture level* came in very
 * low (file peaks ~-30 dBFS vs a healthy ~-6), which drags the Loudness card
 * down and makes HNR/jitter/shimmer read rougher than they are (poor SNR). The
 * actual voice underneath is a lovely first take — feminine pitch, GENUINELY
 * lively melody (not a register-crash mirage), and rock-solid register
 * (100% of phrase endings landed). So this is a "turn the mic up" note, not a
 * "fix your voice" note. Celebrate the real wins; fix the recording.
 * ========================================================================== */

import type { RecordingAnnotations } from "../types";
import { InsightCard, Drill, PhraseEndingStrip, StatCompare } from "../lib";
import { fmt } from "../../zones";

const annotations: RecordingAnnotations = {
  slots: {
    // Pitch landed feminine — say so warmly.
    "note.pitch": ({ recording }) => (
      <>
        {fmt(recording.pitch.mean_hz)} Hz average (median{" "}
        {fmt(recording.pitch.median_hz)}) — you're sitting in the <b>fem</b> zone
        on your very first take 💕 165 Hz+ reads feminine to most ears, and you're
        comfortably above it.
      </>
    ),

    // The Loudness card looks low — but that's the capture, not your voice.
    "note.loudness": () => (
      <>
        this reads low, but it's the <b>recording level</b>, not your projection —
        the file peaked around <b>-30 dBFS</b> (healthy is ~-6). Closer mic + full
        input gain will lift this card a lot next take 🎚️
      </>
    ),

    // Main insight.
    "region.insights": ({ recording, detail }) => {
      const reg = recording.register;
      if (!reg || !detail) return null; // detail loads async

      return (
        <InsightCard
          title="Your voice is already doing the hard parts — let's just turn up the mic 🎀"
          subtitle="The one low number here is the recording level, not anything about how you sound."
          badges={[
            `${fmt(reg.phrases_landed_pct)}% of phrase endings landed`,
            `melody ${fmt(reg.in_register_semitones_sd)} st — genuinely lively`,
            `pitch median ${fmt(recording.pitch.median_hz)} Hz`,
          ]}
        >
          <p>
            First, the happy part — and it's most of the story. Your{" "}
            <b>register is rock-solid</b>: {fmt(reg.in_register_pct)}% of the take
            stayed in register and <b>every single phrase ending landed</b> (
            {reg.n_phrases} of {reg.n_phrases}). Trailing off at the ends of
            phrases is the classic feminization stumble, and you just… didn't. And
            your melody is real: <b>{fmt(reg.in_register_semitones_sd)} semitones</b>{" "}
            of in-register pitch movement — that's lively, expressive prosody, not
            an illusion created by register breaks (the raw number{" "}
            {fmt(reg.semitones_sd)} st barely changes when crashes are removed).
            Pitch is feminine, and F2 resonance is on the bright side too. 🌸
          </p>

          <PhraseEndingStrip detail={detail} />

          <p>
            So what's the one thing to change? <b>Not your voice — your mic.</b>{" "}
            This clip came in very quiet at the file level, and that's worth
            fixing first because a too-quiet recording doesn't just dim the
            Loudness card — it muddies the clarity/steadiness numbers (HNR,
            jitter, shimmer) by burying your voice in the noise floor. Get the
            level up and the dashboard can finally read you accurately.
          </p>

          <StatCompare
            aTitle="this take"
            bTitle="healthy"
            rows={[
              {
                label: "recording peak",
                a: -30.5,
                b: -6,
                unit: "dBFS",
                better: "up",
              },
            ]}
          />

          <Drill title="Turn the level up next take">
            Just two things — your Snowball iCE has no pad switch to worry about,
            so it's simple: (1) get <b>closer</b> — about a hand's width from the
            mic, the single biggest lever. (2) Your input gain is already maxed
            (I bumped it to 100% for you 💕). Then re-run{" "}
            <code>./record.sh "take 2"</code> — aim to feel like you're speaking{" "}
            <i>to someone across the table</i>, not whispering to the screen.
          </Drill>

          <p style={{ marginTop: 12, fontSize: 12.5, color: "var(--ink-soft)" }}>
            Honestly? For a first take this is lovely — the fundamentals that are
            hard to teach are already here. Take two is just about feeding the
            analyzer a louder, cleaner signal so it can show you how good you
            already sound. 🌱
          </p>
        </InsightCard>
      );
    },
  },
};

export default annotations;
