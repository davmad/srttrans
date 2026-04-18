import { ParseError } from '../errors';
import type { ParseResult, SrtBlock } from '../types';

const TIMECODE_RE = /^(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})$/;

export function parseSrt(text: string, sourcePath: string): ParseResult<SrtBlock> {
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const rawBlocks = normalized.split(/\n\s*\n/).filter((b) => b.trim() !== '');

  const blocks: SrtBlock[] = [];
  const warnings: string[] = [];
  let lineOffset = 0;

  for (const raw of rawBlocks) {
    const lines = raw.split('\n');
    const firstLine = lines[0]!;
    const blockLineNumber = lineOffset + 1;

    const index = parseInt(firstLine.trim(), 10);
    if (isNaN(index)) {
      throw new ParseError(sourcePath, blockLineNumber, `Expected integer index, got: "${firstLine}"`);
    }

    const timecodeLine = lines.length > 1 ? lines[1]! : '';
    const timecodeMatch = TIMECODE_RE.exec(timecodeLine.trim());
    if (!timecodeMatch) {
      throw new ParseError(
        sourcePath,
        blockLineNumber + 1,
        `Expected timecode "HH:MM:SS,mmm --> HH:MM:SS,mmm", got: "${timecodeLine}"`,
      );
    }

    const startTime = timecodeMatch[1] as string;
    const endTime = timecodeMatch[2] as string;
    const textLines = lines.slice(2).filter((l) => l !== '');

    if (textLines.length === 0) {
      warnings.push(`Block ${index} at line ${blockLineNumber} has no subtitle text`);
    }

    blocks.push({ index, startTime, endTime, lines: textLines });
    lineOffset += lines.length + 1;
  }

  return { blocks, warnings };
}
