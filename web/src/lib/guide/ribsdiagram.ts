/** A picture of what your hands do at one of the short ribs' steps, drawn by `RibsDiagram`. */
export type RibsDiagramSpec =
  /** Foiling the ends that sit over the snake; `paper` when they're wrapped at the stall, so the foil goes back over the paper. */
  | { kind: 'ribFoil'; paper: boolean }
  /** Wireless probes in: `single` ribs or a whole rack, with `foil` on the ends over the snake. */
  | { kind: 'ribProbe'; single: boolean; foil: boolean }
  /** Throttling down: the One-Touch handle nudged from open towards smoke, and the lid vent left `lid`. */
  | { kind: 'ribVents'; lid: 'open' | 'half' }
  /** Wrapping in butcher paper at the stall with the probe left in: a `single` rib, or the whole rack. */
  | { kind: 'ribWrap'; single: boolean };
