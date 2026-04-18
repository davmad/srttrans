import { formatSrt } from '../../src/formatters/srtFormatter';
import { parseSrt } from '../../src/parsers/srtParser';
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

describe('formatSrt', () => {
  it('formats a single block correctly', () => {
    const output = formatSrt([block1]);
    expect(output).toBe('1\n00:00:01,000 --> 00:00:02,000\nHello world\n');
  });

  it('separates multiple blocks with exactly one blank line', () => {
    const output = formatSrt([block1, block2]);
    expect(output).toBe(
      '1\n00:00:01,000 --> 00:00:02,000\nHello world\n\n2\n00:00:03,000 --> 00:00:04,000\nLine one\nLine two\n',
    );
    const parts = output.split('\n\n');
    expect(parts).toHaveLength(2);
  });

  it('ends with exactly one trailing newline', () => {
    const output = formatSrt([block1]);
    expect(output.endsWith('\n')).toBe(true);
    expect(output.endsWith('\n\n')).toBe(false);
  });

  it('round-trips: parseSrt(formatSrt(blocks)) produces identical blocks', () => {
    const original = [block1, block2];
    const formatted = formatSrt(original);
    const { blocks } = parseSrt(formatted, 'roundtrip.srt');
    expect(blocks).toEqual(original);
  });

  it('preserves multi-line subtitles', () => {
    const output = formatSrt([block2]);
    expect(output).toContain('Line one\nLine two');
  });

  it('formats empty blocks array as empty string with newline', () => {
    const output = formatSrt([]);
    expect(output).toBe('\n');
  });
});
