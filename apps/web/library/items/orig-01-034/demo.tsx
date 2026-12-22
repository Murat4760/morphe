"use client";

import VoiceMusicWaveform, { type WaveformLane } from "./component";

function seeded(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function voicePeaks() {
  const random = seeded(42);
  return Array.from({ length: 64 }, (_, index) => {
    const phrase = Math.sin(index * 0.42) * 0.18 + Math.sin(index * 0.11) * 0.16;
    const pause = index % 17 > 13 ? 0.18 : 0.52;
    return Math.min(0.96, Math.max(0.08, pause + phrase + random() * 0.34));
  });
}

function musicPeaks() {
  const random = seeded(84);
  return Array.from({ length: 64 }, (_, index) => {
    const beat = index % 8 === 0 ? 0.34 : index % 4 === 0 ? 0.22 : 0;
    const sway = Math.sin(index * 0.3) * 0.1;
    return Math.min(0.95, Math.max(0.16, 0.43 + beat + sway + random() * 0.22));
  });
}

const lanes: WaveformLane[] = [
  { id: "voice", label: "Voice", peaks: voicePeaks() },
  { id: "music", label: "Music", peaks: musicPeaks() },
];

export default function Demo() {
  return (
    <VoiceMusicWaveform
      lanes={lanes}
      duration={8}
      initialRatio={0.16}
      title="Voice and music"
      autoSeek
    />
  );
}
