import { ParseError } from '../errors';
import type { FstBlock, ParseResult } from '../types';

const HEADER_RE = /^#(\d+)#$/;

export function parseFst(text: string, sourcePath: string): ParseResult<FstBlock> {
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const rawBlocks = normalized.split(/\n\s*\n/).filter((b) => b.trim() !== '');

  const blocks: FstBlock[] = [];
  const warnings: string[] = [];
  let lineOffset = 0;

  for (const raw of rawBlocks) {
    const lines = raw.split('\n');
    const firstLine = lines[0]!;
    const blockLineNumber = lineOffset + 1;

    const headerMatch = HEADER_RE.exec(firstLine.trim());
    if (!headerMatch) {
      throw new ParseError(
        sourcePath,
        blockLineNumber,
        `Expected FST header "#N#", got: "${firstLine}"`,
      );
    }

    const index = parseInt(headerMatch[1] as string, 10);
    const textLines = lines.slice(1).filter((l) => l !== '');

    if (textLines.length === 0) {
      warnings.push(`Block ${index} at line ${blockLineNumber} has no subtitle text`);
    }

    blocks.push({ index, lines: textLines });
    lineOffset += lines.length + 1;
  }

  return { blocks, warnings };
}
