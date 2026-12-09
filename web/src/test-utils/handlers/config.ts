import type { Config } from '@/api';

// The page's injection supplies the configuration, so nothing fetches it.
export const configFixture: Config = { name: 'bbq', version: '0.1.0' };
