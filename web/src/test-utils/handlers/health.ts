import type { Health } from '@/api';
import { at } from '@/test-utils/time';

// Fixtures are typed with the generated types, so a spec change that breaks
// them fails typecheck. One file per API domain.

export const healthFixture: Health = { status: 'ok', version: '0.1.0', at: at(-12_000) };
