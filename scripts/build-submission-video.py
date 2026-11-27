#!/usr/bin/env python3
"""Build the <=3-minute Firebase submission video from recorded scenes."""

from __future__ import annotations

import json
import hashlib
import math
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / ".tmp/video-build"
RAW = BUILD / "raw"
AUDIO = BUILD / "audio"
RENDERED = BUILD / "rendered"
ASSETS = ROOT / "docs/submissions/firebase-2026/assets"
NARRATION = ROOT / "docs/submissions/firebase-2026/video/narration.json"
FFMPEG = shutil.which("ffmpeg")
if not FFMPEG:
    raise SystemExit("ffmpeg is required")

RENDERED.mkdir(parents=True, exist_ok=True)
ASSETS.mkdir(parents=True, exist_ok=True)


def run(*args: str) -> None:
    subprocess.run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error", *args], check=True)


def duration(path: Path) -> float:
    result = subprocess.run(
        [FFMPEG, "-i", str(path)], text=True, capture_output=True, check=False
    )
    match = re.search(r"Duration: (\d+):(\d+):(\d+(?:\.\d+)?)", result.stderr)
    if not match:
        raise RuntimeError(f"Could not determine duration for {path}")
    hours, minutes, seconds = match.groups()
    return int(hours) * 3600 + int(minutes) * 60 + float(seconds)


def stamp(seconds: float) -> str:
    millis = max(0, round(seconds * 1000))
    hours, millis = divmod(millis, 3_600_000)
    minutes, millis = divmod(millis, 60_000)
    secs, millis = divmod(millis, 1000)
    return f"{hours:02}:{minutes:02}:{secs:02},{millis:03}"


def caption_chunks(text: str, maximum_words: int = 10) -> list[str]:
    words = text.split()
    chunks: list[str] = []
    current: list[str] = []
    for word in words:
        current.append(word)
        sentence_end = word.endswith((".", "?", "!"))
        if len(current) >= maximum_words or (sentence_end and len(current) >= 5):
            chunks.append(" ".join(current))
            current = []
    if current:
        chunks.append(" ".join(current))
    return chunks


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


segments = json.loads(NARRATION.read_text())
timeline: list[dict[str, object]] = []
for segment in segments:
    scene_id = segment["id"]
    source_audio = AUDIO / f"{scene_id}.mp3"
    source_video = RAW / f"{scene_id}.webm"
    processed_audio = RENDERED / f"{scene_id}.m4a"
    output_video = RENDERED / f"{scene_id}.mp4"
    if not source_audio.exists() or not source_video.exists():
        raise SystemExit(f"Missing source media for {scene_id}")

    run(
        "-i",
        str(source_audio),
        "-af",
        "atempo=1.08,loudnorm=I=-16:TP=-1.5:LRA=11,apad=pad_dur=0.7",
        "-c:a",
        "aac",
        "-b:a",
        "160k",
        str(processed_audio),
    )
    target_duration = duration(processed_audio)
    if duration(source_video) + 0.05 < target_duration:
        raise RuntimeError(f"Recorded scene {scene_id} is shorter than its narration")
    fade_out = max(0.0, target_duration - 0.25)
    video_filter = (
        "fps=30,scale=1280:720:force_original_aspect_ratio=decrease,"
        "pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=black,"
        f"fade=t=in:st=0:d=0.25,fade=t=out:st={fade_out:.3f}:d=0.25"
    )
    run(
        "-i",
        str(source_video),
        "-i",
        str(processed_audio),
        "-t",
        f"{target_duration:.3f}",
        "-vf",
        video_filter,
        "-af",
        f"afade=t=in:st=0:d=0.2,afade=t=out:st={fade_out:.3f}:d=0.25",
        "-map",
        "0:v:0",
        "-map",
        "1:a:0",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "19",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "160k",
        "-ar",
        "48000",
        "-movflags",
        "+faststart",
        str(output_video),
    )
    timeline.append(
        {
            "id": scene_id,
            "text": segment["text"],
            "duration": duration(output_video),
            "speech_duration": max(0.1, target_duration - 0.7),
            "video": output_video,
        }
    )

concat_file = RENDERED / "concat.txt"
concat_file.write_text(
    "".join(f"file '{item['video']}'\n" for item in timeline), encoding="utf-8"
)
clean_master = RENDERED / "sofer-hybrid-ai-demo-clean.mp4"
run(
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    str(concat_file),
    "-c",
    "copy",
    "-movflags",
    "+faststart",
    str(clean_master),
)

srt_path = ASSETS / "sofer-hybrid-ai-demo.en.srt"
srt_lines: list[str] = []
cursor = 0.0
caption_number = 1
for item in timeline:
    chunks = caption_chunks(str(item["text"]))
    weights = [max(1, len(chunk.split())) for chunk in chunks]
    total_weight = sum(weights)
    local = 0.15
    usable = float(item["speech_duration"]) - 0.2
    for chunk, weight in zip(chunks, weights):
        span = usable * weight / total_weight
        start = cursor + local
        end = min(cursor + float(item["speech_duration"]), start + span - 0.04)
        srt_lines.extend(
            [str(caption_number), f"{stamp(start)} --> {stamp(end)}", chunk, ""]
        )
        caption_number += 1
        local += span
    cursor += float(item["duration"])
srt_path.write_text("\n".join(srt_lines), encoding="utf-8")

final_video = ASSETS / "sofer-hybrid-ai-demo.mp4"
subtitle_filter = (
    f"subtitles={srt_path}:force_style='FontName=DejaVu Sans,FontSize=13,"
    "PrimaryColour=&H00FFFFFF,OutlineColour=&HC00B1712,BorderStyle=1,"
    "Outline=2,Shadow=1,Alignment=2,MarginV=24'"
)
run(
    "-i",
    str(clean_master),
    "-vf",
    subtitle_filter,
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    "20",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "copy",
    "-movflags",
    "+faststart",
    "-metadata",
    "title=Sofer — Firebase Hybrid AI Hackathon Demo",
    "-metadata",
    "comment=Real UI recording; no successful cloud or on-device model output is claimed.",
    str(final_video),
)

thumbnail = ASSETS / "sofer-hybrid-ai-demo-thumbnail.png"
run("-ss", "1.2", "-i", str(clean_master), "-frames:v", "1", str(thumbnail))

report = {
    "video": str(final_video.relative_to(ROOT)),
    "captions": str(srt_path.relative_to(ROOT)),
    "thumbnail": str(thumbnail.relative_to(ROOT)),
    "duration_seconds": round(duration(final_video), 2),
    "size_bytes": final_video.stat().st_size,
    "resolution": "1280x720",
    "video_codec": "H.264",
    "audio_codec": "AAC",
    "caption_cues": caption_number - 1,
    "sha256": {
        "video": sha256(final_video),
        "captions": sha256(srt_path),
        "thumbnail": sha256(thumbnail),
    },
    "scenes": [{"id": item["id"], "duration": item["duration"]} for item in timeline],
}
(ASSETS / "sofer-hybrid-ai-demo.json").write_text(
    json.dumps(report, indent=2) + "\n", encoding="utf-8"
)
print(json.dumps(report, indent=2))
