import * as fs from 'fs/promises';
import * as os from 'os';
import * as path from 'path';
import { strip } from '../../src/commands/strip';
import { FileNotFoundError, ParseError } from '../../src/errors';

const FIXTURES = path.join(__dirname, '../fixtures');

async function withTempDir(fn: (dir: string) => Promise<void>): Promise<void> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'srttrans-'));
  try {
    await fn(dir);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

describe('strip command', () => {
  it('produces correct .fst output matching fixture', async () => {
    await withTempDir(async (dir) => {
      const srtPath = path.join(dir, 'sample.srt');
      await fs.copyFile(path.join(FIXTURES, 'sample.srt'), srtPath);

      await strip(srtPath);

      const outPath = path.join(dir, 'sample.fst');
      const actual = await fs.readFile(outPath, 'utf-8');
      const expected = await fs.readFile(path.join(FIXTURES, 'sample.fst'), 'utf-8');
      expect(actual).toBe(expected);
    });
  });

  it('throws FileNotFoundError when input file does not exist', async () => {
    await expect(strip('/nonexistent/path/file.srt')).rejects.toThrow(FileNotFoundError);
  });

  it('throws ParseError on malformed .srt input', async () => {
    await withTempDir(async (dir) => {
      const srtPath = path.join(dir, 'bad.srt');
      await fs.writeFile(srtPath, '1\nnot-a-timecode\nHello\n', 'utf-8');
      await expect(strip(srtPath)).rejects.toThrow(ParseError);
    });
  });

  it('writes output to same directory as input', async () => {
    await withTempDir(async (dir) => {
      const srtPath = path.join(dir, 'test.srt');
      await fs.copyFile(path.join(FIXTURES, 'sample.srt'), srtPath);
      await strip(srtPath);
      const outPath = path.join(dir, 'test.fst');
      await expect(fs.access(outPath)).resolves.toBeUndefined();
    });
  });
});
