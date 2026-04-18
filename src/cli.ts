import { strip } from './commands/strip';
import { combine } from './commands/combine';
import { sync } from './commands/sync';
import { SrtTransError } from './errors';

process.on('uncaughtException', (err: Error) => {
  if (err instanceof SrtTransError) {
    process.stderr.write(`Error: ${err.message}\n`);
  } else {
    process.stderr.write(`Internal error: ${err.message}\n`);
  }
  process.exit(1);
});

process.on('unhandledRejection', (reason: unknown) => {
  if (reason instanceof SrtTransError) {
    process.stderr.write(`Error: ${reason.message}\n`);
  } else if (reason instanceof Error) {
    process.stderr.write(`Internal error: ${reason.message}\n`);
  } else {
    process.stderr.write(`Internal error: ${String(reason)}\n`);
  }
  process.exit(1);
});

function printUsage(): void {
  process.stderr.write(
    'Usage:\n' +
    '  srttrans strip <file.srt>\n' +
    '  srttrans combine <file.lang.fst>\n' +
    '  srttrans sync <file.srt> <mappings.json>\n',
  );
}

async function main(): Promise<void> {
  const [command, ...rest] = process.argv.slice(2);

  if (!command) {
    printUsage();
    process.exit(1);
  }

  if (command === 'strip') {
    const [filePath] = rest;
    if (!filePath) { printUsage(); process.exit(1); }
    await strip(filePath);
  } else if (command === 'combine') {
    const [filePath] = rest;
    if (!filePath) { printUsage(); process.exit(1); }
    await combine(filePath);
  } else if (command === 'sync') {
    const [srtPath, jsonPath] = rest;
    if (!srtPath || !jsonPath) { printUsage(); process.exit(1); }
    await sync(srtPath, jsonPath);
  } else {
    process.stderr.write(`Unknown command: ${command}\nUse "strip", "combine", or "sync".\n`);
    process.exit(1);
  }
}

main().catch((err: unknown) => {
  if (err instanceof SrtTransError) {
    process.stderr.write(`Error: ${(err as Error).message}\n`);
  } else if (err instanceof Error) {
    process.stderr.write(`Internal error: ${err.message}\n`);
  } else {
    process.stderr.write(`Internal error: ${String(err)}\n`);
  }
  process.exit(1);
});
