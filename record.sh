#!/usr/bin/env bash
#
# record.sh — capture a voice-training take from your default mic 🌷
#
# Usage:
#   ./record.sh                       # just record → saves a .wav, prints the path
#   ./record.sh "what you practiced"  # record AND auto-run the analyzer with that label
#
# While recording, press  q  (or Ctrl-C) to stop. The clip is saved losslessly
# (mono 44.1 kHz WAV) into recordings-raw/, which is gitignored.
#
set -euo pipefail

cd "$(dirname "$0")"            # always operate from the repo root

LABEL="${1:-}"
OUTDIR="recordings-raw"
mkdir -p "$OUTDIR"

# Timestamped, sortable filename.
STAMP="$(date +%Y-%m-%d_%H%M%S)"
OUT="$OUTDIR/$STAMP.wav"

# Which mic? Whatever PipeWire/Pulse has set as the default *source*.
SRC="$(pactl get-default-source 2>/dev/null || echo default)"

echo "🎀 Recording from: $SRC"
echo "   Saving to:      $OUT"
echo
echo "   ▶ Speak now (the Rainbow Passage works great)."
echo "   ■ Press  q  to stop  (Ctrl-C also works)."
echo

# -f pulse -i default : capture from the current default source (PipeWire pulse layer)
# -ac 1 -ar 44100     : mono, 44.1 kHz — clean for Praat/parselmouth, consistent take-to-take
# pcm_s16le           : lossless WAV (no codec artifacts in the source audio)
ffmpeg -hide_banner -loglevel warning -stats \
       -f pulse -i default \
       -ac 1 -ar 44100 -c:a pcm_s16le \
       "$OUT"

echo
echo "✅ Saved: $OUT"

if [[ -n "$LABEL" ]]; then
  echo
  echo "🔍 Analyzing with label: \"$LABEL\""
  uv run analyze.py "$OUT" --label "$LABEL"
  echo
  echo "🌱 Done — refresh the dashboard (http://localhost:5173/) to see this take,"
  echo "   then ask Claude \"how did that take go?\" for your personalized insight."
else
  echo
  echo "Next: analyze it with"
  echo "   uv run analyze.py \"$OUT\" --label \"what you were practicing\""
  echo "…or just hand the file path to Claude and say \"analyze this\". 💕"
fi
