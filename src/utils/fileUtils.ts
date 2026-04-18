import * as fs from 'fs/promises';
import { FileNotFoundError } from '../errors';

export async function readTextFile(filePath: string): Promise<string> {
  try {
    return await fs.readFile(filePath, 'utf-8');
  } catch (err) {
    if ((err as { code?: string }).code === 'ENOENT') {
      throw new FileNotFoundError(filePath);
    }
    throw err;
  }
}

export async function writeTextFile(filePath: string, content: string): Promise<void> {
  try {
    await fs.writeFile(filePath, content, 'utf-8');
  } catch (err) {
    throw new Error(`Failed to write file ${filePath}: ${(err as Error).message}`);
  }
}
