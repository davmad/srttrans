import type { SrtBlock } from '../types';

export function formatSrt(blocks: SrtBlock[]): string {
  return blocks
    .map((b) => `${b.index}\n${b.startTime} --> ${b.endTime}\n${b.lines.join('\n')}`)
    .join('\n\n') + '\n';
}
