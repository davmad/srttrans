import { validateSyncJson } from '../../src/validators/syncJsonValidator';
import { SyncValidationError } from '../../src/errors';

const SOURCE = 'test.json';

const tp0 = { hour: 0, minute: 0, second: 0, millisecond: 0 };
const tp5 = { hour: 0, minute: 0, second: 5, millisecond: 0 };
const tp10 = { hour: 0, minute: 0, second: 10, millisecond: 0 };
const tp15 = { hour: 0, minute: 0, second: 15, millisecond: 0 };
const tp20 = { hour: 0, minute: 0, second: 20, millisecond: 0 };
const tp30 = { hour: 0, minute: 0, second: 30, millisecond: 0 };

const validRange1 = { start: tp0, end: tp10 };
const validTarget1 = { start: tp0, end: tp20 };
const validRange2 = { start: tp15, end: tp20 };
const validTarget2 = { start: tp20, end: tp30 };

describe('validateSyncJson', () => {
  it('accepts a valid single mapping', () => {
    const result = validateSyncJson([[validRange1, validTarget1]], SOURCE);
    expect(result).toHaveLength(1);
    expect(result[0]![0]).toEqual(validRange1);
    expect(result[0]![1]).toEqual(validTarget1);
  });

  it('accepts two valid sequential mappings', () => {
    const result = validateSyncJson(
      [[validRange1, validTarget1], [validRange2, validTarget2]],
      SOURCE,
    );
    expect(result).toHaveLength(2);
  });

  it('throws on non-array top level', () => {
    expect(() => validateSyncJson({}, SOURCE)).toThrow(SyncValidationError);
    expect(() => validateSyncJson(null, SOURCE)).toThrow(SyncValidationError);
    expect(() => validateSyncJson('string', SOURCE)).toThrow(SyncValidationError);
  });

  it('throws on empty top-level array', () => {
    expect(() => validateSyncJson([], SOURCE)).toThrow(SyncValidationError);
  });

  it('throws on inner array with 1 element', () => {
    expect(() => validateSyncJson([[validRange1]], SOURCE)).toThrow(SyncValidationError);
  });

  it('throws on inner array with 3 elements', () => {
    expect(() => validateSyncJson([[validRange1, validTarget1, validRange1]], SOURCE)).toThrow(SyncValidationError);
  });

  it('throws on non-array inner element', () => {
    expect(() => validateSyncJson([{}], SOURCE)).toThrow(SyncValidationError);
  });

  it('throws when start is missing from a range object', () => {
    const bad = { end: tp10 };
    expect(() => validateSyncJson([[bad, validTarget1]], SOURCE)).toThrow(SyncValidationError);
  });

  it('throws when end is missing from a range object', () => {
    const bad = { start: tp0 };
    expect(() => validateSyncJson([[bad, validTarget1]], SOURCE)).toThrow(SyncValidationError);
  });

  it('throws when a TimePoint field is missing', () => {
    const bad = { start: { hour: 0, minute: 0, second: 0 }, end: tp10 };
    expect(() => validateSyncJson([[bad, validTarget1]], SOURCE)).toThrow(SyncValidationError);
  });

  it('throws on negative value in a TimePoint field', () => {
    const bad = { start: { hour: 0, minute: -1, second: 0, millisecond: 0 }, end: tp10 };
    expect(() => validateSyncJson([[bad, validTarget1]], SOURCE)).toThrow(SyncValidationError);
  });

  it('throws on non-number value in a TimePoint field', () => {
    const bad = { start: { hour: 0, minute: 'zero', second: 0, millisecond: 0 }, end: tp10 };
    expect(() => validateSyncJson([[bad, validTarget1]], SOURCE)).toThrow(SyncValidationError);
  });

  it('throws when start equals end in a range object', () => {
    const bad = { start: tp5, end: tp5 };
    expect(() => validateSyncJson([[bad, validTarget1]], SOURCE)).toThrow(SyncValidationError);
  });

  it('throws when start is later than end in a range object', () => {
    const bad = { start: tp10, end: tp5 };
    expect(() => validateSyncJson([[bad, validTarget1]], SOURCE)).toThrow(SyncValidationError);
  });

  it('throws when second source range starts before first source range ends', () => {
    const overlap = { start: tp5, end: tp10 }; // overlaps with validRange1 which ends at tp10
    expect(() => validateSyncJson([[validRange1, validTarget1], [overlap, validTarget2]], SOURCE))
      .toThrow(SyncValidationError);
  });

  it('throws when source ranges are out of chronological order', () => {
    // range2 comes before range1 in time
    expect(() => validateSyncJson([[validRange2, validTarget2], [validRange1, validTarget1]], SOURCE))
      .toThrow(SyncValidationError);
  });
});
