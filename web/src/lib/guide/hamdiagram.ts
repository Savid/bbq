/** A picture of what your hands do at one of the ham's steps, drawn by `HamDiagram`. */
export interface HamDiagramSpec {
  kind: 'score' | 'foil';
  /** A whole leg, rather than a half that may or may not have the hock. */
  whole: boolean;
}
