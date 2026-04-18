import { parseFst } from '../../src/parsers/fstParser';
import { ParseError } from '../../src/errors';

const SOURCE = 'test.fst';

describe('parseFst', () => {
  it('parses a single well-formed block', () => {
    const text = '#1#\nHello world\n';
    const { blocks, warnings } = parseFst(text, SOURCE);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]).toEqual({ index: 1, lines: ['Hello world'] });
    expect(warnings).toHaveLength(0);
  });

  it('parses multiple FST blocks', () => {
    const text = '#1#\nFirst\n\n#2#\nSecond\n';
    const { blocks } = parseFst(text, SOURCE);
    expect(blocks).toHaveLength(2);
    expect(blocks[0]?.index).toBe(1);
    expect(blocks[1]?.index).toBe(2);
  });

  it('normalizes CRLF line endings', () => {
    const text = '#1#\r\nHello\r\n';
    const { blocks } = parseFst(text, SOURCE);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]?.lines).toEqual(['Hello']);
  });

  it('throws ParseError when header does not match #N# pattern', () => {
    const text = '1\nHello\n';
    expect(() => parseFst(text, SOURCE)).toThrow(ParseError);
  });

  it('throws ParseError when header has non-numeric index', () => {
    const text = '#abc#\nHello\n';
    expect(() => parseFst(text, SOURCE)).toThrow(ParseError);
  });

  it('returns warning (not throw) for empty text block', () => {
    const text = '#1#\n';
    const { blocks, warnings } = parseFst(text, SOURCE);
    expect(blocks).toHaveLength(1);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('no subtitle text');
  });

  it('does not create phantom blocks from trailing blank lines', () => {
    const text = '#1#\nHello\n\n\n';
    const { blocks } = parseFst(text, SOURCE);
    expect(blocks).toHaveLength(1);
  });

  it('preserves multi-line subtitle text', () => {
    const text = '#1#\nLine one\nLine two\n';
    const { blocks } = parseFst(text, SOURCE);
    expect(blocks[0]?.lines).toEqual(['Line one', 'Line two']);
  });

  it('parses index as a number', () => {
    const text = '#45#\nHello\n';
    const { blocks } = parseFst(text, SOURCE);
    expect(typeof blocks[0]?.index).toBe('number');
    expect(blocks[0]?.index).toBe(45);
  });

  it('handles multiple blank lines between blocks', () => {
    const text = '#1#\nFirst\n\n\n\n#2#\nSecond\n';
    const { blocks } = parseFst(text, SOURCE);
    expect(blocks).toHaveLength(2);
  });
});
