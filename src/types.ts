export interface SrtBlock {
  index: number;
  startTime: string;
  endTime: string;
  lines: string[];
}

export interface FstBlock {
  index: number;
  lines: string[];
}

export interface ParseResult<T> {
  blocks: T[];
  warnings: string[];
}

export interface TimePoint {
  hour: number;
  minute: number;
  second: number;
  millisecond: number;
}

export interface TimeRange {
  start: TimePoint;
  end: TimePoint;
}

export type SyncMapping = [TimeRange, TimeRange];
