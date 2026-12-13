#!/usr/bin/env bash
# Re-encode public/audio MP3s to 32 kbps mono 22.05 kHz (skips files already at 32k).
cd "$(dirname "$0")/.." || exit 1
find public/audio -name '*.mp3' -print0 | xargs -0 -P 8 -I{} bash -c '
  f="{}"; br=$(ffprobe -v error -show_entries stream=bit_rate -of csv=p=0 "$f")
  [ "$br" = "32000" ] && exit 0
  ffmpeg -nostdin -loglevel error -y -i "$f" -codec:a libmp3lame -b:a 32k -ac 1 -ar 22050 "$f.tmp.mp3" && mv "$f.tmp.mp3" "$f"'
