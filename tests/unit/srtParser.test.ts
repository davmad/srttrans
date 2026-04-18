import { parseSrt } from '../../src/parsers/srtParser';
import { ParseError } from '../../src/errors';

const SOURCE = 'test.srt';

describe('parseSrt', () => {
  it('parses a single well-formed block', () => {
    const text = '1\n00:00:01,000 --> 00:00:02,000\nHello world\n';
    const { blocks, warnings } = parseSrt(text, SOURCE);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]).toEqual({
      index: 1,
      startTime: '00:00:01,000',
      endTime: '00:00:02,000',
      lines: ['Hello world'],
    });
    expect(warnings).toHaveLength(0);
  });

  it('parses multiple blocks separated by blank lines', () => {
    const text = '1\n00:00:01,000 --> 00:00:02,000\nFirst\n\n2\n00:00:03,000 --> 00:00:04,000\nSecond\n';
    const { blocks } = parseSrt(text, SOURCE);
    expect(blocks).toHaveLength(2);
    expect(blocks[0]?.index).toBe(1);
    expect(blocks[1]?.index).toBe(2);
  });

  it('normalizes CRLF line endings', () => {
    const text = '1\r\n00:00:01,000 --> 00:00:02,000\r\nHello\r\n';
    const { blocks } = parseSrt(text, SOURCE);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]?.lines).toEqual(['Hello']);
  });

  it('normalizes CR-only line endings', () => {
    const text = '1\r00:00:01,000 --> 00:00:02,000\rHello\r';
    const { blocks } = parseSrt(text, SOURCE);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]?.lines).toEqual(['Hello']);
  });

  it('throws ParseError when timecode line is missing', () => {
    const text = '1\nHello world\n';
    expect(() => parseSrt(text, SOURCE)).toThrow(ParseError);
  });

  it('throws ParseError when timecode separator is malformed', () => {
    const text = '1\n00:00:01,000 - 00:00:02,000\nHello\n';
    expect(() => parseSrt(text, SOURCE)).toThrow(ParseError);
  });

  it('throws ParseError when index is not an integer', () => {
    const text = 'abc\n00:00:01,000 --> 00:00:02,000\nHello\n';
    expect(() => parseSrt(text, SOURCE)).toThrow(ParseError);
  });

  it('returns warning (not throw) for block with no text lines', () => {
    const text = '1\n00:00:01,000 --> 00:00:02,000\n';
    const { blocks, warnings } = parseSrt(text, SOURCE);
    expect(blocks).toHaveLength(1);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('no subtitle text');
  });

  it('does not create phantom blocks from trailing blank lines', () => {
    const text = '1\n00:00:01,000 --> 00:00:02,000\nHello\n\n\n';
    const { blocks } = parseSrt(text, SOURCE);
    expect(blocks).toHaveLength(1);
  });

  it('preserves multi-line subtitles', () => {
    const text = '1\n00:00:01,000 --> 00:00:02,000\nLine one\nLine two\nLine three\n';
    const { blocks } = parseSrt(text, SOURCE);
    expect(blocks[0]?.lines).toEqual(['Line one', 'Line two', 'Line three']);
  });

  it('parses block index as a number', () => {
    const text = '42\n00:00:01,000 --> 00:00:02,000\nHello\n';
    const { blocks } = parseSrt(text, SOURCE);
    expect(typeof blocks[0]?.index).toBe('number');
    expect(blocks[0]?.index).toBe(42);
  });

  it('throws ParseError when block has only an index line (no timecode or text)', () => {
    // Block '42' has lines.length === 1, so lines[1] is undefined — hits the lines.length > 1 false path
    const text = '42\n\n2\n00:00:01,000 --> 00:00:02,000\nHello\n';
    expect(() => parseSrt(text, SOURCE)).toThrow(ParseError);
  });

  it('handles multiple blank lines between blocks', () => {
    const text = '1\n00:00:01,000 --> 00:00:02,000\nFirst\n\n\n\n2\n00:00:03,000 --> 00:00:04,000\nSecond\n';
    const { blocks } = parseSrt(text, SOURCE);
    expect(blocks).toHaveLength(2);
  });
});
