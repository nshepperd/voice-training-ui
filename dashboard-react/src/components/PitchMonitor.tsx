import { useEffect, useRef, useState } from "react";
import type { Zone } from "../zones";
import { zoneOf } from "../zones";

/* ───────────────────────────────────────────────────────────────────────────
 * Live pitch monitor — reads the mic in real time and shows your current pitch
 * against the same zone bands as the dashboard, so you can hold your target
 * (fem zone, 165 Hz+) while doing straw/lip-trill warm-ups.
 *
 * Pitch detection is time-domain autocorrelation (the classic ACF approach with
 * an RMS gate + parabolic interpolation). No dependencies, runs in a rAF loop.
 * Mic constraints disable the browser's AGC/denoise/echo so we measure the true
 * signal — same "raw is better" principle the recorder uses.
 * ────────────────────────────────────────────────────────────────────────── */

function autoCorrelate(buf: Float32Array, sampleRate: number): number {
  const SIZE = buf.length;
  let rms = 0;
  for (let i = 0; i < SIZE; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / SIZE);
  if (rms < 0.01) return -1; // too quiet → no confident pitch

  // trim near-silent ends so the correlation locks onto the voiced part
  let r1 = 0;
  let r2 = SIZE - 1;
  const thres = 0.2;
  for (let i = 0; i < SIZE / 2; i++)
    if (Math.abs(buf[i]) < thres) {
      r1 = i;
      break;
    }
  for (let i = 1; i < SIZE / 2; i++)
    if (Math.abs(buf[SIZE - i]) < thres) {
      r2 = SIZE - i;
      break;
    }
  const b = buf.slice(r1, r2);
  const N = b.length;
  const c = new Array(N).fill(0);
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N - i; j++) c[i] += b[j] * b[j + i];

  let d = 0;
  while (d < N - 1 && c[d] > c[d + 1]) d++;
  let maxval = -1;
  let maxpos = -1;
  for (let i = d; i < N; i++)
    if (c[i] > maxval) {
      maxval = c[i];
      maxpos = i;
    }
  let T0 = maxpos;
  if (T0 <= 0) return -1;

  // parabolic interpolation around the peak for sub-sample accuracy
  const x1 = c[T0 - 1];
  const x2 = c[T0];
  const x3 = c[T0 + 1] ?? x2;
  const a = (x1 + x3 - 2 * x2) / 2;
  const bb = (x3 - x1) / 2;
  if (a) T0 = T0 - bb / (2 * a);

  const f = sampleRate / T0;
  return f > 50 && f < 600 ? f : -1; // plausible speaking range only
}

interface PitchMonitorProps {
  zones: Zone[];
  lo: number;
  hi: number;
  /** the feminine threshold to celebrate crossing (Hz) */
  targetLo: number;
  /** optional marker for "your usual" pitch (e.g. recent median) */
  baselineHz?: number | null;
}

export function PitchMonitor({
  zones,
  lo,
  hi,
  targetLo,
  baselineHz,
}: PitchMonitorProps) {
  const [running, setRunning] = useState(false);
  const [hz, setHz] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ctxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const emaRef = useRef<number | null>(null); // smoothed pitch
  const quietRef = useRef(0); // consecutive silent frames

  const stop = () => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
    emaRef.current = null;
    setHz(null);
    setRunning(false);
  };

  // tidy up if the component unmounts mid-listen
  useEffect(() => () => stop(), []);

  const start = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      const ctx = new AudioContext();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      src.connect(analyser);
      streamRef.current = stream;
      ctxRef.current = ctx;
      setRunning(true);

      const buf = new Float32Array(analyser.fftSize);
      let last = 0;
      const loop = (t: number) => {
        rafRef.current = requestAnimationFrame(loop);
        if (t - last < 33) return; // throttle to ~30fps
        last = t;
        analyser.getFloatTimeDomainData(buf);
        const f = autoCorrelate(buf, ctx.sampleRate);
        if (f < 0) {
          // hold for a few frames, then blank so it doesn't look frozen
          if (++quietRef.current > 8) {
            emaRef.current = null;
            setHz(null);
          }
          return;
        }
        quietRef.current = 0;
        emaRef.current =
          emaRef.current == null ? f : emaRef.current * 0.7 + f * 0.3;
        setHz(emaRef.current);
      };
      rafRef.current = requestAnimationFrame(loop);
    } catch (e) {
      setError(
        e instanceof DOMException && e.name === "NotAllowedError"
          ? "mic permission denied — allow it in your browser to use the monitor 🌸"
          : `couldn't open the mic: ${String(e)}`,
      );
      setRunning(false);
    }
  };

  const pct =
    hz == null ? null : Math.max(0, Math.min(1, (hz - lo) / (hi - lo)));
  const zone = zoneOf(zones, hz);
  const onTarget = hz != null && hz >= targetLo;
  // a legible ink for the big number, derived from the current zone
  const inkFor: Record<string, string> = {
    masc: "#5e7fb8",
    neutral: "#c79a3c",
    fem: "#e07ab0",
  };
  const readoutColor =
    hz == null ? "var(--ink-soft)" : (zone && inkFor[zone.name]) || "#8a6aa8";

  const feedback = (() => {
    if (hz == null) return running ? "listening… speak or hum 🎙️" : "";
    if (onTarget) return "in the fem zone — hold it here 💕";
    if (zone?.name === "neutral") return "almost! nudge a little higher 🌱";
    return "a little low — lift the pitch up ⬆️";
  })();

  const mark = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;

  return (
    <div className="pm-card">
      <div className="pm-top">
        <div className="pm-readout">
          <span className="pm-hz" style={{ color: readoutColor }}>
            {hz == null ? "––" : Math.round(hz)}
          </span>
          <span className="pm-unit">Hz</span>
        </div>
        <button
          type="button"
          className={`pm-btn ${running ? "stop" : ""}`}
          onClick={running ? stop : start}
        >
          {running ? "■ stop" : "● start monitor"}
        </button>
      </div>

      <div className="pm-scale">
        {/* zone bands */}
        <div className="pm-bands">
          {zones.map((z, i) => (
            <div
              key={i}
              className="pm-band"
              style={{
                left: mark(Math.max(z.from, lo)),
                width: `${((Math.min(z.to, hi) - Math.max(z.from, lo)) / (hi - lo)) * 100}%`,
                background: z.color,
              }}
              title={z.name}
            />
          ))}
        </div>
        {/* target line (fem threshold) */}
        <div className="pm-target" style={{ left: mark(targetLo) }}>
          <span className="pm-target-tag">fem 165+</span>
        </div>
        {/* baseline marker (your usual) */}
        {baselineHz != null && (
          <div
            className="pm-baseline"
            style={{ left: mark(baselineHz) }}
            title={`your recent median ~${Math.round(baselineHz)} Hz`}
          />
        )}
        {/* live needle */}
        {pct != null && (
          <div
            className={`pm-needle ${onTarget ? "on" : ""}`}
            style={{ left: `${pct * 100}%` }}
          />
        )}
      </div>
      <div className="pm-axis">
        <span>{lo}</span>
        <span>{hi} Hz</span>
      </div>

      <p className={`pm-feedback ${onTarget ? "on" : ""}`}>{feedback}</p>
      {error && <p className="pm-error">{error}</p>}
    </div>
  );
}
