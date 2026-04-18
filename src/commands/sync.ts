import { parseSrt } from '../parsers/srtParser';
import { formatSrt } from '../formatters/srtFormatter';
import { readTextFile, writeTextFile } from '../utils/fileUtils';
import { syncOutputPath } from '../utils/pathUtils';
import { timecodeToMs, msToTimecode, timePointToMs } from '../utils/timeUtils';
import { validateSyncJson } from '../validators/syncJsonValidator';
import { SyncValidationError } from '../errors';
import type { SrtBlock } from '../types';

export async function sync(srtPath: string, jsonPath: string): Promise<void> {
  const srtText = await readTextFile(srtPath);
  const { blocks, warnings } = parseSrt(srtText, srtPath);

  for (const warning of warnings) {
    process.stderr.write(`Warning: ${warning}\n`);
  }

  const jsonText = await readTextFile(jsonPath);
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch (err) {
    throw new SyncValidationError(jsonPath, `Invalid JSON syntax: ${(err as Error).message}`);
  }

  const mappings = validateSyncJson(parsed, jsonPath);

  const precomputed = mappings.map(([source, target]) => ({
    sourceStartMs: timePointToMs(source.start),
    sourceEndMs: timePointToMs(source.end),
    targetStartMs: timePointToMs(target.start),
    targetEndMs: timePointToMs(target.end),
  }));

  const remapped: SrtBlock[] = blocks.map((block) => {
    const blockStartMs = timecodeToMs(block.startTime);

    const mapping = precomputed.find(
      (m) => blockStartMs >= m.sourceStartMs && blockStartMs <= m.sourceEndMs,
    );

    if (!mapping) return block;

    const { sourceStartMs, sourceEndMs, targetStartMs, targetEndMs } = mapping;
    const ratio = (targetEndMs - targetStartMs) / (sourceEndMs - sourceStartMs);
    const blockEndMs = timecodeToMs(block.endTime);

    return {
      ...block,
      startTime: msToTimecode(Math.round(targetStartMs + (blockStartMs - sourceStartMs) * ratio)),
      endTime: msToTimecode(Math.round(targetStartMs + (blockEndMs - sourceStartMs) * ratio)),
    };
  });

  const output = formatSrt(remapped);
  const outPath = syncOutputPath(srtPath);
  await writeTextFile(outPath, output);

  process.stdout.write(`Wrote ${outPath}\n`);
}
