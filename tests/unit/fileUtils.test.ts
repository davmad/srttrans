import * as os from 'os';
import * as path from 'path';
import { readTextFile, writeTextFile } from '../../src/utils/fileUtils';
import { FileNotFoundError } from '../../src/errors';

jest.mock('fs/promises', () => {
  const actual = jest.requireActual<typeof import('fs/promises')>('fs/promises');
  return {
    ...actual,
    readFile: jest.fn(actual.readFile),
    writeFile: jest.fn(actual.writeFile),
  };
});

import * as fs from 'fs/promises';

const mockReadFile = fs.readFile as jest.MockedFunction<typeof fs.readFile>;
const mockWriteFile = fs.writeFile as jest.MockedFunction<typeof fs.writeFile>;

afterEach(() => {
  mockReadFile.mockReset();
  mockWriteFile.mockReset();
  mockReadFile.mockImplementation(
    jest.requireActual<typeof import('fs/promises')>('fs/promises').readFile,
  );
  mockWriteFile.mockImplementation(
    jest.requireActual<typeof import('fs/promises')>('fs/promises').writeFile,
  );
});

describe('readTextFile', () => {
  it('reads and returns file content', async () => {
    const dir = await jest.requireActual<typeof import('fs/promises')>('fs/promises')
      .mkdtemp(path.join(os.tmpdir(), 'srttrans-fu-'));
    const filePath = path.join(dir, 'test.txt');
    await jest.requireActual<typeof import('fs/promises')>('fs/promises')
      .writeFile(filePath, 'hello world', 'utf-8');
    const content = await readTextFile(filePath);
    expect(content).toBe('hello world');
    await jest.requireActual<typeof import('fs/promises')>('fs/promises')
      .rm(dir, { recursive: true, force: true });
  });

  it('throws FileNotFoundError when file does not exist', async () => {
    await expect(readTextFile('/nonexistent/path/file.txt')).rejects.toThrow(FileNotFoundError);
  });

  it('throws FileNotFoundError with the correct filePath property', async () => {
    const filePath = '/nonexistent/path/file.txt';
    const err = await readTextFile(filePath).catch((e) => e);
    expect(err).toBeInstanceOf(FileNotFoundError);
    expect((err as FileNotFoundError).filePath).toBe(filePath);
  });

  it('rethrows non-ENOENT errors unchanged', async () => {
    const permError = Object.assign(new Error('permission denied'), { code: 'EACCES' });
    mockReadFile.mockRejectedValueOnce(permError);
    const err = await readTextFile('/some/file.txt').catch((e) => e);
    expect(err).toBe(permError);
    expect(err).not.toBeInstanceOf(FileNotFoundError);
  });
});

describe('writeTextFile', () => {
  it('writes content to a file', async () => {
    const dir = await jest.requireActual<typeof import('fs/promises')>('fs/promises')
      .mkdtemp(path.join(os.tmpdir(), 'srttrans-fu-'));
    const filePath = path.join(dir, 'out.txt');
    await writeTextFile(filePath, 'written content');
    const content = await jest.requireActual<typeof import('fs/promises')>('fs/promises')
      .readFile(filePath, 'utf-8');
    expect(content).toBe('written content');
    await jest.requireActual<typeof import('fs/promises')>('fs/promises')
      .rm(dir, { recursive: true, force: true });
  });

  it('throws an Error with context when write fails', async () => {
    mockWriteFile.mockRejectedValueOnce(new Error('disk full'));
    await expect(writeTextFile('/some/out.txt', 'data')).rejects.toThrow('Failed to write file /some/out.txt: disk full');
  });
});
