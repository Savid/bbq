/** Step diagrams' type size, in panel units, and their line weights. */
export const TYPE = 15;
export const line = { strokeWidth: 1.8, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
export const thin = { ...line, strokeWidth: 1.1 } as const;
