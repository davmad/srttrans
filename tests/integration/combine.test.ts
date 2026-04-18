import * as fs from 'fs/promises';
import * as os from 'os';
import * as path from 'path';
import { combine } from '../../src/commands/combine';
import { FileNotFoundError, MissingPairError, MismatchedIndexError } from '../../src/errors';

const FIXTURES = path.join(__dirname, '../fixtures');

async function withTempDir(fn: (dir: string) => Promise<void>): Promise<void> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'srttrans-'));
  try {
    await fn(dir);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

describe('combine command', () => {
  it('produces correct merged .srt output matching fixture', async () => {
    await withTempDir(async (dir) => {
      await fs.copyFile(path.join(FIXTURES, 'sample.srt'), path.join(dir, 'sample.srt'));
      await fs.copyFile(path.join(FIXTURES, 'sample.he.fst'), path.join(dir, 'sample.he.fst'));

      await combine(path.join(dir, 'sample.he.fst'));

      const outPath = path.join(dir, 'sample.he.srt');
      const actual = await fs.readFile(outPath, 'utf-8');
      const expected = await fs.readFile(path.join(FIXTURES, 'sample.he.srt'), 'utf-8');
      expect(actual).toBe(expected);
    });
  });

  it('throws FileNotFoundError when .fst file does not exist', async () => {
    await expect(combine('/nonexistent/path/file.he.fst')).rejects.toThrow(FileNotFoundError);
  });

  it('throws MissingPairError when source .srt is not found', async () => {
    await withTempDir(async (dir) => {
      const fstPath = path.join(dir, 'sample.he.fst');
      await fs.copyFile(path.join(FIXTURES, 'sample.he.fst'), fstPath);
      // No sample.srt in dir
      await expect(combine(fstPath)).rejects.toThrow(MissingPairError);
    });
  });

  it('throws MismatchedIndexError when block count differs', async () => {
    await withTempDir(async (dir) => {
      // .srt has 3 blocks; write .fst with 2 blocks
      await fs.copyFile(path.join(FIXTURES, 'sample.srt'), path.join(dir, 'sample.srt'));
      const fstPath = path.join(dir, 'sample.he.fst');
      await fs.writeFile(fstPath, '#1#\nשלום!\n\n#2#\nשתיים\n', 'utf-8');
      await expect(combine(fstPath)).rejects.toThrow(MismatchedIndexError);
    });
  });

  it('throws MismatchedIndexError when block indices do not align', async () => {
    await withTempDir(async (dir) => {
      await fs.copyFile(path.join(FIXTURES, 'sample.srt'), path.join(dir, 'sample.srt'));
      const fstPath = path.join(dir, 'sample.he.fst');
      // Wrong indices: 1, 3, 2 instead of 1, 2, 3
      await fs.writeFile(fstPath, '#1#\nא\n\n#3#\nב\n\n#2#\nג\n', 'utf-8');
      await expect(combine(fstPath)).rejects.toThrow(MismatchedIndexError);
    });
  });

  it('emits warnings to stderr when fst has empty-text blocks', async () => {
    await withTempDir(async (dir) => {
      await fs.copyFile(path.join(FIXTURES, 'sample.srt'), path.join(dir, 'sample.srt'));
      // FST block #2 has no text lines — triggers fstWarnings loop
      const fstPath = path.join(dir, 'sample.he.fst');
      await fs.writeFile(fstPath, '#1#\nשלום!\n\n#2#\n\n#3#\nשלום שוב!\n', 'utf-8');
      const stderrSpy = jest.spyOn(process.stderr, 'write').mockImplementation(() => true);
      try {
        await combine(fstPath);
        expect(stderrSpy).toHaveBeenCalledWith(expect.stringContaining('Warning:'));
      } finally {
        stderrSpy.mockRestore();
      }
    });
  });

  it('emits warnings to stderr when srt source has empty-text blocks', async () => {
    await withTempDir(async (dir) => {
      // SRT with an empty-text block — triggers srtWarnings loop
      const srtContent = '1\n00:00:01,000 --> 00:00:02,500\n\n\n2\n00:00:03,000 --> 00:00:05,000\nHello\n\n3\n00:00:06,000 --> 00:00:08,000\nBye\n';
      await fs.writeFile(path.join(dir, 'sample.srt'), srtContent, 'utf-8');
      const fstPath = path.join(dir, 'sample.he.fst');
      await fs.writeFile(fstPath, '#1#\nשלום!\n\n#2#\nשלום\n\n#3#\nביי\n', 'utf-8');
      const stderrSpy = jest.spyOn(process.stderr, 'write').mockImplementation(() => true);
      try {
        await combine(fstPath);
        expect(stderrSpy).toHaveBeenCalledWith(expect.stringContaining('Warning:'));
      } finally {
        stderrSpy.mockRestore();
      }
    });
  });

  it('writes output to same directory as input', async () => {
    await withTempDir(async (dir) => {
      await fs.copyFile(path.join(FIXTURES, 'sample.srt'), path.join(dir, 'sample.srt'));
      await fs.copyFile(path.join(FIXTURES, 'sample.he.fst'), path.join(dir, 'sample.he.fst'));
      await combine(path.join(dir, 'sample.he.fst'));
      await expect(fs.access(path.join(dir, 'sample.he.srt'))).resolves.toBeUndefined();
    });
  });
});
