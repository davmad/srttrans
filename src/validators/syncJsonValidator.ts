import { SyncValidationError } from '../errors';
import type { SyncMapping, TimePoint, TimeRange } from '../types';
import { timePointToMs } from '../utils/timeUtils';

function fail(sourcePath: string, detail: string): never {
  throw new SyncValidationError(sourcePath, detail);
}

function validateTimePoint(value: unknown, path: string, sourcePath: string): TimePoint {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    fail(sourcePath, `${path} must be an object`);
  }
  const obj = value as Record<string, unknown>;
  for (const field of ['hour', 'minute', 'second', 'millisecond'] as const) {
    const v = obj[field];
    if (typeof v !== 'number' || !isFinite(v)) {
      fail(sourcePath, `${path}.${field} must be a finite number`);
    }
    if (v < 0) {
      fail(sourcePath, `${path}.${field} must not be negative`);
    }
  }
  return {
    hour: obj['hour'] as number,
    minute: obj['minute'] as number,
    second: obj['second'] as number,
    millisecond: obj['millisecond'] as number,
  };
}

function validateTimeRange(value: unknown, path: string, sourcePath: string): TimeRange {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    fail(sourcePath, `${path} must be an object`);
  }
  const obj = value as Record<string, unknown>;
  if (!('start' in obj)) fail(sourcePath, `${path} is missing 'start'`);
  if (!('end' in obj)) fail(sourcePath, `${path} is missing 'end'`);

  const start = validateTimePoint(obj['start'], `${path}.start`, sourcePath);
  const end = validateTimePoint(obj['end'], `${path}.end`, sourcePath);

  if (timePointToMs(start) >= timePointToMs(end)) {
    fail(sourcePath, `${path}.start must be earlier than ${path}.end`);
  }
  return { start, end };
}

export function validateSyncJson(raw: unknown, sourcePath: string): SyncMapping[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    fail(sourcePath, 'Top level must be a non-empty array');
  }

  const mappings: SyncMapping[] = [];

  for (let i = 0; i < raw.length; i++) {
    const inner = raw[i];
    if (!Array.isArray(inner) || inner.length !== 2) {
      fail(sourcePath, `Item at index ${i} must be an array of exactly 2 elements`);
    }
    const source = validateTimeRange(inner[0], `[${i}][0]`, sourcePath);
    const target = validateTimeRange(inner[1], `[${i}][1]`, sourcePath);
    mappings.push([source, target]);
  }

  // Validate source ranges are non-overlapping and in chronological order
  for (let i = 1; i < mappings.length; i++) {
    const prevEnd = timePointToMs(mappings[i - 1]![0].end);
    const currStart = timePointToMs(mappings[i]![0].start);
    if (prevEnd >= currStart) {
      fail(
        sourcePath,
        `Source range end at index ${i - 1} must be earlier than source range start at index ${i}`,
      );
    }
  }

  return mappings;
}
