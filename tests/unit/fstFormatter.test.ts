import { formatFst } from '../../src/formatters/fstFormatter';
import type { SrtBlock } from '../../src/types';

const block1: SrtBlock = {
  index: 1,
  startTime: '00:00:01,000',
  endTime: '00:00:02,000',
  lines: ['Hello world'],
};

const block2: SrtBlock = {
  index: 2,
  startTime: '00:00:03,000',
  endTime: '00:00:04,000',
  lines: ['Line one', 'Line two'],
};

describe('formatFst', () => {
  it('formats a single block correctly', () => {
    const output = formatFst([block1]);
    expect(output).toBe('#1#\nHello world\n');
  });

  it('does not include time ranges in output', () => {
    const output = formatFst([block1, block2]);
    expect(output).not.toContain('-->');
    expect(output).not.toContain('00:00:01,000');
  });

  it('separates multiple blocks with exactly one blank line', () => {
    const output = formatFst([block1, block2]);
    expect(output).toBe('#1#\nHello world\n\n#2#\nLine one\nLine two\n');
    const parts = output.split('\n\n');
    expect(parts).toHaveLength(2);
  });

  it('ends with exactly one trailing newline', () => {
    const output = formatFst([block1]);
    expect(output.endsWith('\n')).toBe(true);
    expect(output.endsWith('\n\n')).toBe(false);
  });

  it('preserves multi-line subtitles', () => {
    const output = formatFst([block2]);
    expect(output).toContain('Line one\nLine two');
  });

  it('wraps index in hashes', () => {
    const output = formatFst([block1]);
    expect(output.startsWith('#1#')).toBe(true);
  });

  it('formats empty blocks array as trailing newline only', () => {
    const output = formatFst([]);
    expect(output).toBe('\n');
  });

  it('strips leading dash and space from text lines', () => {
    const block: SrtBlock = { index: 1, startTime: '00:00:01,000', endTime: '00:00:02,000', lines: ['- Hello'] };
    expect(formatFst([block])).toBe('#1#\nHello\n');
  });

  it('strips leading spaces from text lines', () => {
    const block: SrtBlock = { index: 1, startTime: '00:00:01,000', endTime: '00:00:02,000', lines: ['   Hello'] };
    expect(formatFst([block])).toBe('#1#\nHello\n');
  });

  it('strips leading dashes only', () => {
    const block: SrtBlock = { index: 1, startTime: '00:00:01,000', endTime: '00:00:02,000', lines: ['--Hello'] };
    expect(formatFst([block])).toBe('#1#\nHello\n');
  });

  it('strips leading non-word chars from each line in a multi-line block', () => {
    const block: SrtBlock = { index: 1, startTime: '00:00:01,000', endTime: '00:00:02,000', lines: ['- First', '- Second'] };
    expect(formatFst([block])).toBe('#1#\nFirst\nSecond\n');
  });

  it('does not alter lines that already start with a word character', () => {
    const block: SrtBlock = { index: 1, startTime: '00:00:01,000', endTime: '00:00:02,000', lines: ['Hello world'] };
    expect(formatFst([block])).toBe('#1#\nHello world\n');
  });

  it('strips leading non-word chars from Hebrew text', () => {
    const block: SrtBlock = { index: 1, startTime: '00:00:01,000', endTime: '00:00:02,000', lines: ['- שלום'] };
    expect(formatFst([block])).toBe('#1#\nשלום\n');
  });
});
