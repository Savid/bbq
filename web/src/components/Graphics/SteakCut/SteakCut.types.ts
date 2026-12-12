export interface SteakCutProps {
  /** The temperature at the centre, °C: it sets the colour of the cut. */
  celsius: number;
  /** Draw it side-on at this thickness (cm), to scale, with a dimension line; otherwise cut in half from above. */
  thickness?: number;
  className?: string;
}
