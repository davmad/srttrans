import type { SrtBlock } from '../types';

function stripLeadingNonWord(line: string): string {
  return line.replace(/^[^\p{L}\p{N}]+/u, '');
}

export function formatFst(blocks: SrtBlock[]): string {
  return blocks
    .map((b) => `#${b.index}#\n${b.lines.map(stripLeadingNonWord).join('\n')}`)
    .join('\n\n') + '\n';
}
