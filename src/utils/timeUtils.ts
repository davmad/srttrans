import type { TimePoint } from '../types';

export function timePointToMs(tp: TimePoint): number {
  return (tp.hour * 3600 + tp.minute * 60 + tp.second) * 1000 + tp.millisecond;
}

export function timecodeToMs(timecode: string): number {
  const match = /^(\d{2}):(\d{2}):(\d{2}),(\d{3})$/.exec(timecode);
  if (!match) {
    throw new Error(`Invalid timecode format: "${timecode}"`);
  }
  const [, hh, mm, ss, ms] = match;
  return timePointToMs({
    hour: parseInt(hh!, 10),
    minute: parseInt(mm!, 10),
    second: parseInt(ss!, 10),
    millisecond: parseInt(ms!, 10),
  });
}

export function msToTimecode(ms: number): string {
  const total = Math.floor(ms);
  const millisecond = total % 1000;
  const totalSeconds = Math.floor(total / 1000);
  const second = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minute = totalMinutes % 60;
  const hour = Math.floor(totalMinutes / 60);

  const pad2 = (n: number) => String(n).padStart(2, '0');
  const pad3 = (n: number) => String(n).padStart(3, '0');
  return `${pad2(hour)}:${pad2(minute)}:${pad2(second)},${pad3(millisecond)}`;
}
