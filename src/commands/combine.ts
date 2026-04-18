import * as fs from 'fs/promises';
import { parseFst } from '../parsers/fstParser';
import { parseSrt } from '../parsers/srtParser';
import { formatSrt } from '../formatters/srtFormatter';
import { readTextFile, writeTextFile } from '../utils/fileUtils';
import { fstToSrtSourcePath, fstToSrtOutputPath } from '../utils/pathUtils';
import { MissingPairError, MismatchedIndexError } from '../errors';
import type { SrtBlock } from '../types';

export async function combine(fstPath: string): Promise<void> {
  const fstText = await readTextFile(fstPath);
  const { blocks: fstBlocks, warnings: fstWarnings } = parseFst(fstText, fstPath);

  for (const warning of fstWarnings) {
    process.stderr.write(`Warning: ${warning}\n`);
  }

  const srtSourcePath = fstToSrtSourcePath(fstPath);
  try {
    await fs.access(srtSourcePath);
  } catch {
    throw new MissingPairError(fstPath, srtSourcePath);
  }

  const srtText = await readTextFile(srtSourcePath);
  const { blocks: srtBlocks, warnings: srtWarnings } = parseSrt(srtText, srtSourcePath);

  for (const warning of srtWarnings) {
    process.stderr.write(`Warning: ${warning}\n`);
  }

  if (fstBlocks.length !== srtBlocks.length) {
    throw new MismatchedIndexError(
      fstBlocks.length,
      srtBlocks.length,
    );
  }

  const merged: SrtBlock[] = fstBlocks.map((fstBlock, i) => {
    const srtBlock = srtBlocks[i]!;
    if (fstBlock.index !== srtBlock.index) {
      throw new MismatchedIndexError(fstBlock.index, srtBlock.index);
    }
    return {
      index: srtBlock.index,
      startTime: srtBlock.startTime,
      endTime: srtBlock.endTime,
      lines: fstBlock.lines,
    };
  });

  const srtOutput = formatSrt(merged);
  const outPath = fstToSrtOutputPath(fstPath);
  await writeTextFile(outPath, srtOutput);

  process.stdout.write(`Wrote ${outPath}\n`);
}
