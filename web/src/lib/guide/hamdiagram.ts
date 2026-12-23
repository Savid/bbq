/** A picture of what your hands do at one of the ham's steps, drawn by `HamDiagram`. */
export interface HamDiagramSpec {
  kind: 'peel' | 'score' | 'foil' | 'probe' | 'sit' | 'glaze';
  /** A whole leg, rather than a half that may or may not have the hock. */
  whole: boolean;
  /** Minutes between the glaze's coats. */
  every?: number;
}
