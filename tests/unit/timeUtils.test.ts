import { timecodeToMs, msToTimecode, timePointToMs } from '../../src/utils/timeUtils';

describe('timePointToMs', () => {
  it('converts zero timepoint to 0', () => {
    expect(timePointToMs({ hour: 0, minute: 0, second: 0, millisecond: 0 })).toBe(0);
  });

  it('converts hours correctly', () => {
    expect(timePointToMs({ hour: 1, minute: 0, second: 0, millisecond: 0 })).toBe(3600000);
  });

  it('converts minutes correctly', () => {
    expect(timePointToMs({ hour: 0, minute: 1, second: 0, millisecond: 0 })).toBe(60000);
  });

  it('converts seconds correctly', () => {
    expect(timePointToMs({ hour: 0, minute: 0, second: 1, millisecond: 0 })).toBe(1000);
  });

  it('converts milliseconds correctly', () => {
    expect(timePointToMs({ hour: 0, minute: 0, second: 0, millisecond: 782 })).toBe(782);
  });

  it('converts a composite timepoint', () => {
    expect(timePointToMs({ hour: 0, minute: 3, second: 42, millisecond: 782 })).toBe(222782);
  });
});

describe('timecodeToMs', () => {
  it('converts 00:00:01,000 to 1000', () => {
    expect(timecodeToMs('00:00:01,000')).toBe(1000);
  });

  it('converts 00:00:00,000 to 0', () => {
    expect(timecodeToMs('00:00:00,000')).toBe(0);
  });

  it('converts 01:25:56,822 correctly', () => {
    const expected = (1 * 3600 + 25 * 60 + 56) * 1000 + 822;
    expect(timecodeToMs('01:25:56,822')).toBe(expected);
  });

  it('throws on invalid format', () => {
    expect(() => timecodeToMs('invalid')).toThrow();
  });
});

describe('msToTimecode', () => {
  it('converts 0 to 00:00:00,000', () => {
    expect(msToTimecode(0)).toBe('00:00:00,000');
  });

  it('converts 1000 to 00:00:01,000', () => {
    expect(msToTimecode(1000)).toBe('00:00:01,000');
  });

  it('converts large value correctly', () => {
    const ms = (1 * 3600 + 25 * 60 + 56) * 1000 + 822;
    expect(msToTimecode(ms)).toBe('01:25:56,822');
  });

  it('pads single-digit values with zeros', () => {
    expect(msToTimecode(61500)).toBe('00:01:01,500');
  });

  it('round-trips with timecodeToMs', () => {
    const cases = ['00:00:01,000', '01:25:56,822', '00:00:00,000', '00:01:01,500'];
    for (const tc of cases) {
      expect(msToTimecode(timecodeToMs(tc))).toBe(tc);
    }
  });
});
