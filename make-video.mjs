// make-video.mjs — builds video.mp4 and keyframes.jpg for the Astral Age
// Sprint entry, "One Minute of Star Magic".
//
// The four scene paintings in scenes/ and the four animated shots in clips/
// were generated for this entry (prompts recorded in PROMPTS.md). This
// program is everything after that: it synthesizes the original New Age pad
// soundtrack from scratch, assembles the four shots into one vertical
// 1080x1920 video with crossfades, and extracts the keyframes sheet from
// the finished video with the exact ffmpeg commands the bounty specifies.
//
// Run on a machine with Node 18+ and ffmpeg/ffprobe:
//   node make-video.mjs

import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const CLIPS = [
  'clips/clip-1-opening.mp4',
  'clips/clip-2-temple.mp4',
  'clips/clip-3-whale.mp4',
  'clips/clip-4-finale.mp4',
];
const CLIP_SECONDS = 10; // each generated shot is exactly 10s
const CROSSFADE = 1; // seconds of overlap between shots
const DURATION = CLIPS.length * CLIP_SECONDS - (CLIPS.length - 1) * CROSSFADE; // 37s

function run(cmd, args) {
  execFileSync(cmd, args, { cwd: root, stdio: 'inherit' });
}

function capture(cmd, args) {
  return execFileSync(cmd, args, { cwd: root, encoding: 'utf8' }).trim();
}

// ---------------------------------------------------------------------------
// Soundtrack: an original New Age pad, synthesized note by note.
// Four slow chords (Am9, Fmaj7, Cmaj9, G6/9), each held for one shot, with a
// soft plucked arpeggio and a low drone. No samples, nothing borrowed.
// ---------------------------------------------------------------------------

const SAMPLE_RATE = 44100;

// Chord voicings as MIDI notes, low to high; arpeggio lines above them.
const CHORDS = [
  { pad: [45, 52, 59, 60, 64], arp: [69, 72, 76, 71, 76, 72] }, // Am9
  { pad: [41, 48, 57, 64], arp: [65, 69, 72, 76, 72, 69] }, // Fmaj7
  { pad: [48, 55, 59, 62, 64], arp: [67, 71, 74, 76, 74, 71] }, // Cmaj9
  { pad: [43, 50, 59, 64, 69], arp: [67, 71, 74, 81, 74, 71] }, // G6/9
];

const freq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

// Smooth 0..1 ramp used for pad attacks and releases.
const ramp = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

function synthesizePad() {
  const frames = Math.round(DURATION * SAMPLE_RATE);
  const left = new Float64Array(frames);
  const right = new Float64Array(frames);
  const chordSeconds = DURATION / CHORDS.length;
  const attack = 2.6; // seconds for a chord to bloom
  const release = 2.6; // seconds it rings into the next chord

  // Pad voices: two detuned oscillators per note, gentle tremolo, spread
  // across the stereo field by voice position.
  CHORDS.forEach((chord, ci) => {
    const start = ci * chordSeconds;
    const end = Math.min(DURATION, start + chordSeconds + release);
    chord.pad.forEach((midi, vi) => {
      const f = freq(midi);
      const pan = chord.pad.length === 1 ? 0 : -0.45 + (0.9 * vi) / (chord.pad.length - 1);
      const gainL = 0.055 * Math.sqrt((1 - pan) / 2) * Math.SQRT2;
      const gainR = 0.055 * Math.sqrt((1 + pan) / 2) * Math.SQRT2;
      const detune = Math.pow(2, 4 / 1200); // +4 cents on the second oscillator
      const tremoloPhase = vi * 1.7 + ci;
      const from = Math.floor(start * SAMPLE_RATE);
      const to = Math.min(frames, Math.ceil(end * SAMPLE_RATE));
      for (let n = from; n < to; n++) {
        const t = n / SAMPLE_RATE;
        const env =
          ramp((t - start) / attack) *
          ramp((end - t) / release);
        if (env <= 0) continue;
        const tremolo = 1 - 0.16 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.07 * t + tremoloPhase));
        const phase = 2 * Math.PI * f * t;
        const voice =
          Math.sin(phase) +
          0.32 * Math.sin(2 * phase) +
          0.1 * Math.sin(3 * phase) +
          0.8 * Math.sin(phase * detune + 0.6);
        const sample = env * tremolo * voice;
        left[n] += sample * gainL;
        right[n] += sample * gainR;
      }
    });

    // Low drone on the chord root, an octave under the lowest pad voice.
    const droneFreq = freq(chord.pad[0] - 12);
    const from = Math.floor(start * SAMPLE_RATE);
    const to = Math.min(frames, Math.ceil(end * SAMPLE_RATE));
    for (let n = from; n < to; n++) {
      const t = n / SAMPLE_RATE;
      const env = ramp((t - start) / attack) * ramp((end - t) / release);
      const sample = env * 0.045 * Math.sin(2 * Math.PI * droneFreq * t);
      left[n] += sample;
      right[n] += sample;
    }
  });

  // Plucked arpeggio: one soft sine bell every 0.77s, walking each chord's
  // line, alternating sides. A ping-pong feedback delay (applied below)
  // gives it the spacious echo.
  const step = DURATION / 48;
  for (let i = 0; i < 48; i++) {
    const chord = CHORDS[Math.min(CHORDS.length - 1, Math.floor(i / 12))];
    const midi = chord.arp[i % chord.arp.length];
    const f = freq(midi);
    const start = i * step + 0.4;
    const pan = i % 2 === 0 ? -0.35 : 0.35;
    const gainL = 0.085 * Math.sqrt((1 - pan) / 2) * Math.SQRT2;
    const gainR = 0.085 * Math.sqrt((1 + pan) / 2) * Math.SQRT2;
    const from = Math.floor(start * SAMPLE_RATE);
    const to = Math.min(frames, from + Math.round(3 * SAMPLE_RATE));
    for (let n = from; n < to; n++) {
      const t = (n - from) / SAMPLE_RATE;
      const env = Math.exp(-t / 0.85) * Math.min(1, t / 0.008);
      const phase = 2 * Math.PI * f * t;
      const sample = env * (Math.sin(phase) + 0.35 * Math.sin(2 * phase));
      left[n] += sample * gainL;
      right[n] += sample * gainR;
    }
  }

  // Ping-pong delay: each channel feeds the other, 0.38s apart.
  const delayFrames = Math.round(0.38 * SAMPLE_RATE);
  const wet = 0.22;
  const feedback = 0.34;
  const delayL = new Float64Array(frames);
  const delayR = new Float64Array(frames);
  for (let n = 0; n < frames; n++) {
    const back = n - delayFrames;
    delayL[n] = left[n] + (back >= 0 ? feedback * delayR[back] : 0);
    delayR[n] = right[n] + (back >= 0 ? feedback * delayL[back] : 0);
  }
  for (let n = 0; n < frames; n++) {
    left[n] += wet * delayL[n];
    right[n] += wet * delayR[n];
  }

  // Master: fade in and out, soft-clip, normalize to -1 dB peak.
  let peak = 0;
  for (let n = 0; n < frames; n++) {
    const t = n / SAMPLE_RATE;
    const fade = ramp(t / 1.5) * ramp((DURATION - t) / 3.5);
    left[n] = Math.tanh(left[n] * fade);
    right[n] = Math.tanh(right[n] * fade);
    peak = Math.max(peak, Math.abs(left[n]), Math.abs(right[n]));
  }
  const scale = peak > 0 ? 0.89 / peak : 1;

  // 16-bit stereo WAV.
  const dataBytes = frames * 4;
  const wav = Buffer.alloc(44 + dataBytes);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + dataBytes, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); // PCM
  wav.writeUInt16LE(2, 22); // stereo
  wav.writeUInt32LE(SAMPLE_RATE, 24);
  wav.writeUInt32LE(SAMPLE_RATE * 4, 28);
  wav.writeUInt16LE(4, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(dataBytes, 40);
  for (let n = 0; n < frames; n++) {
    wav.writeInt16LE(Math.round(left[n] * scale * 32767), 44 + n * 4);
    wav.writeInt16LE(Math.round(right[n] * scale * 32767), 46 + n * 4);
  }
  return wav;
}

// ---------------------------------------------------------------------------
// Assembly: upscale each shot to 1080x1920, crossfade them in story order,
// lay the synthesized soundtrack under, encode H.264 + AAC.
// ---------------------------------------------------------------------------

function assembleVideo(audioPath) {
  const inputs = [];
  for (const clip of CLIPS) inputs.push('-i', clip);
  inputs.push('-i', audioPath);

  const filters = CLIPS.map(
    (_, i) =>
      `[${i}:v]scale=1080:1920:flags=lanczos,fps=24,format=yuv420p,setsar=1[v${i}]`,
  );
  let current = 'v0';
  for (let i = 1; i < CLIPS.length; i++) {
    const offset = i * CLIP_SECONDS - i * CROSSFADE;
    const out = i === CLIPS.length - 1 ? 'vx' : `x${i}`;
    filters.push(
      `[${current}][v${i}]xfade=transition=fade:duration=${CROSSFADE}:offset=${offset}[${out}]`,
    );
    current = out;
  }
  // xfade negotiates a 4:4:4 format; convert back to yuv420p for the
  // High-profile encode every player expects.
  filters.push(
    `[vx]fade=t=in:st=0:d=0.6,fade=t=out:st=${DURATION - 1}:d=1,format=yuv420p[vout]`,
  );

  run('ffmpeg', [
    '-v', 'error', '-y',
    ...inputs,
    '-filter_complex', filters.join(';'),
    '-map', '[vout]',
    '-map', `${CLIPS.length}:a`,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '24',
    '-profile:v', 'high', '-level', '4.2',
    '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-ac', '2',
    '-t', String(DURATION),
    '-movflags', '+faststart',
    'video.mp4',
  ]);
}

// ---------------------------------------------------------------------------
// Keyframes sheet: the bounty specifies the exact commands. Eight stills at
// (i + 0.5) * duration / 8, each fitted into 248x441 on black, tiled 4x2
// with 4px padding. If the sheet is over 1 MiB, the last command runs again
// with -q:v 8 in place of -q:v 3, as the rules direct.
// ---------------------------------------------------------------------------

function extractKeyframes() {
  const duration = Number(
    capture('ffprobe', [
      '-v', 'error',
      '-show_entries', 'format=duration',
      '-of', 'csv=p=0',
      'video.mp4',
    ]),
  );
  const stillsDir = mkdtempSync(join(tmpdir(), 'astral-stills-'));
  try {
    for (let i = 0; i < 8; i++) {
      const t = (((i + 0.5) * duration) / 8).toFixed(3);
      run('ffmpeg', [
        '-v', 'error', '-y',
        '-ss', t,
        '-i', 'video.mp4',
        '-frames:v', '1',
        '-vf',
        'scale=248:441:force_original_aspect_ratio=decrease,pad=248:441:(ow-iw)/2:(oh-ih)/2:black',
        join(stillsDir, `still-${i}.png`),
      ]);
    }
    const tile = (quality) =>
      run('ffmpeg', [
        '-v', 'error', '-y',
        '-i', join(stillsDir, 'still-%d.png'),
        '-vf', 'tile=4x2:padding=4:color=black',
        '-frames:v', '1',
        '-q:v', String(quality),
        'keyframes.jpg',
      ]);
    tile(3);
    if (statSync(join(root, 'keyframes.jpg')).size > 1048576) tile(8);
  } finally {
    rmSync(stillsDir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------

const audioPath = join(tmpdir(), 'astral-age-soundtrack.wav');
writeFileSync(audioPath, synthesizePad());
console.log(`soundtrack synthesized (${DURATION}s)`);
assembleVideo(audioPath);
console.log('video.mp4 assembled');
extractKeyframes();
console.log('keyframes.jpg extracted');
for (const file of ['video.mp4', 'keyframes.jpg']) {
  const bytes = statSync(join(root, file)).size;
  console.log(`${file}: ${(bytes / 1048576).toFixed(2)} MiB`);
}
