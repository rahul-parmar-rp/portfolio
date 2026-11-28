#!/system/bin/sh
# Sort WhatsApp videos into DEST/YYYY/YYYY-MM/ by date.
# Date comes from the VID-YYYYMMDD-WAxxxx.mp4 filename; falls back to file mtime.
# Set DRYRUN=1 to only preview (no files moved).

SRC="/storage/emulated/0/Android/media/com.whatsapp/WhatsApp/Media/WhatsApp Video"
DEST="/sdcard/WhatsApp Videos Sorted"

moved=0
skipped_exist=0
total=0

for f in "$SRC"/*.mp4; do
  [ -e "$f" ] || continue
  total=$((total+1))
  base=${f##*/}

  ymd=$(echo "$base" | sed -nE 's/.*VID-([0-9]{8}).*/\1/p')
  if [ -z "$ymd" ]; then
    ymd=$(echo "$base" | grep -oE '[0-9]{8}' | head -1)
  fi

  if [ -n "$ymd" ]; then
    y=$(echo "$ymd" | cut -c1-4)
    m=$(echo "$ymd" | cut -c5-6)
  else
    mt=$(stat -c %y "$f" 2>/dev/null)
    y=$(echo "$mt" | cut -c1-4)
    m=$(echo "$mt" | cut -c6-7)
  fi

  # sanity: year 2000-2099, month 01-12; else bucket as Unknown
  case "$y" in 20[0-9][0-9]) ;; *) y="Unknown"; m="" ;; esac
  case "$m" in 0[1-9]|1[0-2]) ;; *) m="" ;; esac

  if [ "$y" = "Unknown" ] || [ -z "$m" ]; then
    tgt="$DEST/Unknown"
    label="Unknown"
  else
    tgt="$DEST/$y/$y-$m"
    label="$y-$m"
  fi

  if [ "$DRYRUN" = "1" ]; then
    echo "$label"
    continue
  fi

  mkdir -p "$tgt"
  if [ -e "$tgt/$base" ]; then
    echo "SKIP (exists): $base"
    skipped_exist=$((skipped_exist+1))
    continue
  fi
  if mv "$f" "$tgt/"; then
    moved=$((moved+1))
  else
    echo "FAIL: $base"
  fi
done

if [ "$DRYRUN" = "1" ]; then
  echo "DRYRUN total candidates: $total"
else
  echo "DONE moved=$moved skipped_exist=$skipped_exist total=$total"
fi
