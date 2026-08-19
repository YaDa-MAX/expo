import { domainForDay } from './brief';
import { runPipeline } from './pipeline';
import { domains } from '../../src/domain';
import type { DomainId } from '../../src/domain/types';

/**
 * CLI for the daily catalog run.
 *
 *   npm run catalog:update -- --dry-run
 *   npm run catalog:update -- --domain=tools --max=5
 *
 * Writes nothing unless the agent produced entries that validate. Exit code 0
 * also covers "nothing new today" — that is a normal outcome, not a failure.
 */

interface Args {
  domain: DomainId;
  max: number;
  dryRun: boolean;
  model?: string;
}

function parseArgs(argv: string[]): Args {
  const flags = new Map<string, string>();
  for (const arg of argv) {
    const match = /^--([^=]+)(?:=(.*))?$/.exec(arg);
    if (match) flags.set(match[1], match[2] ?? 'true');
  }

  const requested = flags.get('domain');
  if (requested && !domains.some((domain) => domain.id === requested)) {
    throw new Error(
      `Unbekannte Themenwelt „${requested}". Möglich sind: ${domains.map((domain) => domain.id).join(', ')}`,
    );
  }

  return {
    domain: (requested as DomainId | undefined) ?? domainForDay(new Date()),
    max: Number(flags.get('max') ?? 6),
    dryRun: flags.get('dry-run') === 'true',
    ...(flags.get('model') ? { model: flags.get('model') as string } : {}),
  };
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  await runPipeline(args);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
