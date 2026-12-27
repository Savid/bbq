import type { JSX } from 'react';
import type { Step } from '@/lib/guide/cooks';
import { HamDiagram } from './HamDiagram';
import { RibsDiagram } from './RibsDiagram';

/** A step's big hands-on picture, whichever cook it's from. */
export function StepDiagram({ spec }: { spec: NonNullable<Step['diagram']> }): JSX.Element {
  return spec.kind === 'ribFoil' || spec.kind === 'ribProbe' || spec.kind === 'ribVents' || spec.kind === 'ribWrap' ? (
    <RibsDiagram spec={spec} />
  ) : (
    <HamDiagram spec={spec} />
  );
}
