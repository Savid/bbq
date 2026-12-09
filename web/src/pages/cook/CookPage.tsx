import type { JSX } from 'react';
import { NextLesson } from '@/components/Layout/NextLesson';
import { PageHeader } from '@/components/Layout/PageHeader';
import { COOKS } from '@/lib/guide/cooks';
import { LightExtras } from './components/LightExtras';
import { RibsDay } from './components/RibsDay';
import { Stepper } from './components/Stepper';
import type { CookPageProps } from './CookPage.types';

/** A cook, step by step, with what goes with it: the chimney kit, or the short ribs' day. */
export function CookPage({ cook }: CookPageProps): JSX.Element {
  const def = COOKS[cook];

  return (
    <div>
      <PageHeader title={def.title} summary={def.summary} stats={def.stats} before={def.before} />
      <Stepper key={cook} cook={cook} />
      {cook === 'light' && <LightExtras />}
      {cook === 'short-ribs' && <RibsDay />}
      <NextLesson from={cook} />
    </div>
  );
}
