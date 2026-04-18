export class SrtTransError extends Error {
  readonly code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class FileNotFoundError extends SrtTransError {
  readonly filePath: string;

  constructor(filePath: string) {
    super(`File not found: ${filePath}`, 'FILE_NOT_FOUND');
    this.filePath = filePath;
  }
}

export class ParseError extends SrtTransError {
  readonly filePath: string;
  readonly lineNumber: number;
  readonly detail: string;

  constructor(filePath: string, lineNumber: number, detail: string) {
    super(`Parse error in ${filePath} at line ${lineNumber}: ${detail}`, 'PARSE_ERROR');
    this.filePath = filePath;
    this.lineNumber = lineNumber;
    this.detail = detail;
  }
}

export class MissingPairError extends SrtTransError {
  readonly fstPath: string;
  readonly expectedSrtPath: string;

  constructor(fstPath: string, expectedSrtPath: string) {
    super(
      `Cannot find source .srt file for ${fstPath}. Expected: ${expectedSrtPath}`,
      'MISSING_PAIR',
    );
    this.fstPath = fstPath;
    this.expectedSrtPath = expectedSrtPath;
  }
}

export class SyncValidationError extends SrtTransError {
  readonly sourcePath: string;
  readonly detail: string;

  constructor(sourcePath: string, detail: string) {
    super(`Sync JSON validation error in ${sourcePath}: ${detail}`, 'SYNC_VALIDATION_ERROR');
    this.sourcePath = sourcePath;
    this.detail = detail;
  }
}

export class MismatchedIndexError extends SrtTransError {
  readonly fstIndex: number;
  readonly srtIndex: number;

  constructor(fstIndex: number, srtIndex: number) {
    super(
      `Block index mismatch: .fst has index ${fstIndex} but .srt has index ${srtIndex}`,
      'MISMATCHED_INDEX',
    );
    this.fstIndex = fstIndex;
    this.srtIndex = srtIndex;
  }
}
