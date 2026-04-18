import * as path from 'path';
import { ParseError } from '../errors';

export function srtOutputPath(srtInput: string): string {
  const dir = path.dirname(srtInput);
  const base = path.basename(srtInput, '.srt');
  return path.join(dir, `${base}.fst`);
}

export function fstToSrtSourcePath(fstInput: string): string {
  if (!fstInput.endsWith('.fst')) {
    throw new ParseError(fstInput, 0, 'Input file must have a .fst extension');
  }
  const dir = path.dirname(fstInput);
  // Strip .fst, then strip the language suffix (last remaining extension)
  const withoutFst = path.basename(fstInput, '.fst');
  const base = path.basename(withoutFst, path.extname(withoutFst));
  return path.join(dir, `${base}.srt`);
}

export function fstToSrtOutputPath(fstInput: string): string {
  if (!fstInput.endsWith('.fst')) {
    throw new ParseError(fstInput, 0, 'Input file must have a .fst extension');
  }
  const dir = path.dirname(fstInput);
  // Replace the .fst extension with .srt, preserving any language suffix
  const withoutFst = path.basename(fstInput, '.fst');
  return path.join(dir, `${withoutFst}.srt`);
}

export function syncOutputPath(srtInput: string): string {
  const dir = path.dirname(srtInput);
  const base = path.basename(srtInput, '.srt');
  return path.join(dir, `${base}.synced.srt`);
}
