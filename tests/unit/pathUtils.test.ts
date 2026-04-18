import { srtOutputPath, fstToSrtSourcePath, fstToSrtOutputPath, syncOutputPath } from '../../src/utils/pathUtils';
import { ParseError } from '../../src/errors';

describe('srtOutputPath', () => {
  it('replaces .srt extension with .fst', () => {
    expect(srtOutputPath('a/b/sample.srt')).toBe('a/b/sample.fst');
  });

  it('works with simple filename', () => {
    expect(srtOutputPath('movie.srt')).toBe('movie.fst');
  });

  it('works with dotted base filename', () => {
    expect(srtOutputPath('a/b/my.movie.srt')).toBe('a/b/my.movie.fst');
  });
});

describe('fstToSrtSourcePath', () => {
  it('strips language suffix from x.he.fst → x.srt', () => {
    expect(fstToSrtSourcePath('a/b/x.he.fst')).toBe('a/b/x.srt');
  });

  it('handles plain x.fst → x.srt (no language suffix)', () => {
    expect(fstToSrtSourcePath('a/b/sample.fst')).toBe('a/b/sample.srt');
  });

  it('strips only the language suffix from my.movie.he.fst → my.movie.srt', () => {
    expect(fstToSrtSourcePath('a/b/my.movie.he.fst')).toBe('a/b/my.movie.srt');
  });

  it('works with simple path', () => {
    expect(fstToSrtSourcePath('movie.he.fst')).toBe('movie.srt');
  });

  it('throws ParseError when input does not end in .fst', () => {
    expect(() => fstToSrtSourcePath('movie.srt')).toThrow(ParseError);
  });
});

describe('fstToSrtOutputPath', () => {
  it('converts x.he.fst → x.he.srt', () => {
    expect(fstToSrtOutputPath('a/b/x.he.fst')).toBe('a/b/x.he.srt');
  });

  it('converts x.fst → x.srt', () => {
    expect(fstToSrtOutputPath('a/b/sample.fst')).toBe('a/b/sample.srt');
  });

  it('converts my.movie.he.fst → my.movie.he.srt', () => {
    expect(fstToSrtOutputPath('a/b/my.movie.he.fst')).toBe('a/b/my.movie.he.srt');
  });

  it('throws ParseError when input does not end in .fst', () => {
    expect(() => fstToSrtOutputPath('movie.srt')).toThrow(ParseError);
  });
});

describe('syncOutputPath', () => {
  it('produces .synced.srt from simple filename', () => {
    expect(syncOutputPath('movie.srt')).toBe('movie.synced.srt');
  });

  it('produces .synced.srt with directory preserved', () => {
    expect(syncOutputPath('/path/to/movie.srt')).toBe('/path/to/movie.synced.srt');
  });

  it('works with dotted base filename', () => {
    expect(syncOutputPath('a/b/my.movie.srt')).toBe('a/b/my.movie.synced.srt');
  });
});
