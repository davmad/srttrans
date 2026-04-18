import * as fs from 'fs/promises';
import * as os from 'os';
import * as path from 'path';
import { sync } from '../../src/commands/sync';
import { FileNotFoundError, SyncValidationError } from '../../src/errors';

const FIXTURES = path.join(__dirname, '../fixtures');

async function withTempDir(fn: (dir: string) => Promise<void>): Promise<void> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'srttrans-sync-'));
  try {
    await fn(dir);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

describe('sync command', () => {
  it('remaps blocks inside source range and leaves others unchanged', async () => {
    await withTempDir(async (dir) => {
      const srtPath = path.join(dir, 'sample.srt');
      await fs.copyFile(path.join(FIXTURES, 'sample.srt'), srtPath);
      await sync(srtPath, path.join(FIXTURES, 'sample.sync.json'));

      const outPath = path.join(dir, 'sample.synced.srt');
      const content = await fs.readFile(outPath, 'utf-8');
      const lines = content.split('\n');

      // Block 1: 1000ms → 2000ms, 3500ms → 7000ms (ratio ×2)
      expect(lines[1]).toBe('00:00:02,000 --> 00:00:07,000');

      // Block 2: 5000ms → 10000ms, 8000ms → 16000ms (ratio ×2)
      expect(lines[5]).toBe('00:00:10,000 --> 00:00:16,000');

      // Block 3: starts at 10000ms, outside source range [0–7000ms] → unchanged
      // Block 2 has 2 text lines, so block 3 timecode is at index 10
      expect(lines[10]).toBe('00:00:10,000 --> 00:00:12,000');
    });
  });

  it('writes output to <name>.synced.srt in same directory as input', async () => {
    await withTempDir(async (dir) => {
      const srtPath = path.join(dir, 'sample.srt');
      await fs.copyFile(path.join(FIXTURES, 'sample.srt'), srtPath);
      await sync(srtPath, path.join(FIXTURES, 'sample.sync.json'));
      await expect(fs.access(path.join(dir, 'sample.synced.srt'))).resolves.toBeUndefined();
    });
  });

  it('preserves block text and indices', async () => {
    await withTempDir(async (dir) => {
      const srtPath = path.join(dir, 'sample.srt');
      await fs.copyFile(path.join(FIXTURES, 'sample.srt'), srtPath);
      await sync(srtPath, path.join(FIXTURES, 'sample.sync.json'));

      const content = await fs.readFile(path.join(dir, 'sample.synced.srt'), 'utf-8');
      expect(content).toContain('Hello, world!');
      expect(content).toContain('This is a subtitle');
      expect(content).toContain('Goodbye!');
    });
  });

  it('throws FileNotFoundError when .srt file does not exist', async () => {
    await expect(
      sync('/nonexistent/path/movie.srt', path.join(FIXTURES, 'sample.sync.json')),
    ).rejects.toThrow(FileNotFoundError);
  });

  it('throws FileNotFoundError when .json file does not exist', async () => {
    await withTempDir(async (dir) => {
      const srtPath = path.join(dir, 'sample.srt');
      await fs.copyFile(path.join(FIXTURES, 'sample.srt'), srtPath);
      await expect(
        sync(srtPath, '/nonexistent/mappings.json'),
      ).rejects.toThrow(FileNotFoundError);
    });
  });

  it('throws SyncValidationError on malformed JSON syntax', async () => {
    await withTempDir(async (dir) => {
      const srtPath = path.join(dir, 'sample.srt');
      await fs.copyFile(path.join(FIXTURES, 'sample.srt'), srtPath);
      const jsonPath = path.join(dir, 'bad.json');
      await fs.writeFile(jsonPath, '{ not valid json', 'utf-8');
      await expect(sync(srtPath, jsonPath)).rejects.toThrow(SyncValidationError);
    });
  });

  it('throws SyncValidationError on invalid JSON structure (not an array)', async () => {
    await withTempDir(async (dir) => {
      const srtPath = path.join(dir, 'sample.srt');
      await fs.copyFile(path.join(FIXTURES, 'sample.srt'), srtPath);
      const jsonPath = path.join(dir, 'bad.json');
      await fs.writeFile(jsonPath, '{}', 'utf-8');
      await expect(sync(srtPath, jsonPath)).rejects.toThrow(SyncValidationError);
    });
  });

  it('throws SyncValidationError on invalid JSON structure (missing fields)', async () => {
    await withTempDir(async (dir) => {
      const srtPath = path.join(dir, 'sample.srt');
      await fs.copyFile(path.join(FIXTURES, 'sample.srt'), srtPath);
      const jsonPath = path.join(dir, 'bad.json');
      await fs.writeFile(jsonPath, '[[{"start":{},"end":{}},[]]]\n', 'utf-8');
      await expect(sync(srtPath, jsonPath)).rejects.toThrow(SyncValidationError);
    });
  });

  it('does not overwrite the original .srt file', async () => {
    await withTempDir(async (dir) => {
      const srtPath = path.join(dir, 'sample.srt');
      await fs.copyFile(path.join(FIXTURES, 'sample.srt'), srtPath);
      const originalContent = await fs.readFile(srtPath, 'utf-8');
      await sync(srtPath, path.join(FIXTURES, 'sample.sync.json'));
      const afterContent = await fs.readFile(srtPath, 'utf-8');
      expect(afterContent).toBe(originalContent);
    });
  });
});
