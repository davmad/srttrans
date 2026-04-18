import { parseSrt } from '../parsers/srtParser';
import { formatFst } from '../formatters/fstFormatter';
import { readTextFile, writeTextFile } from '../utils/fileUtils';
import { srtOutputPath } from '../utils/pathUtils';

export async function strip(srtPath: string): Promise<void> {
  const text = await readTextFile(srtPath);
  const { blocks, warnings } = parseSrt(text, srtPath);

  for (const warning of warnings) {
    process.stderr.write(`Warning: ${warning}\n`);
  }

  const fstText = formatFst(blocks);
  const outPath = srtOutputPath(srtPath);
  await writeTextFile(outPath, fstText);

  process.stdout.write(`Wrote ${outPath}\n`);
}
