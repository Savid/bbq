import { WHOLE_LEG_KG } from '@/lib/guide/ham';
import { snakeLook, snakeSweep, SNAKE_START, type Food, type KettleState } from '@/lib/guide/kettle';
import { C, GROUND, polar, SIDE_FOOD_X, ventAt, type NoteSpec } from './geometry';

/** What the side cutaway calls the pork pieces on the grate. */
const PORK_NAMES: Record<KettleState['pork'], string> = {
  chop: 'Chops',
  steak: 'Steaks',
  scotch: 'Scotch steaks',
  fillet: 'Fillets',
  strip: 'Strips',
  belly: 'Belly',
  loin: 'Loin',
  rack: 'Rack',
};

/** Labels for the side cutaway, with leaders to what they name. */
export function sideNotes(s: KettleState): NoteSpec[] {
  const notes: NoteSpec[] = [];
  const y = 366;
  const lead = (x: number): readonly [number, number] => [x, 336];
  const look = { hot: 'Burning', unlit: 'Unlit', ash: 'Burnt out' } as const;
  if (s.coals === 'bank' || s.coals === 'b1') {
    const x = s.coals === 'bank' ? 232 : 226;
    notes.push({ text: s.lit ? 'Hot coals' : 'Unlit coals', x, y, to: lead(x) });
  }
  if (s.coals === 'b2')
    notes.push({ text: 'Hot coals', x: 226, y, to: lead(226) }, { text: 'Hot coals', x: 414, y, to: lead(414) });
  if (s.coals === 'snake') {
    notes.push(
      { text: look[snakeLook(0.1, s.burn)], x: 192, y, to: lead(192) },
      { text: look[snakeLook(0.98, s.burn)], x: 448, y, to: lead(448) }
    );
  }
  if (s.pan) {
    const x = s.pan === 'dripR' ? 408 : 320;
    notes.push({
      text: s.pan === 'water' ? 'Water pan' : s.pan === 'dripWater' ? 'Water in the tray' : 'Drip tray',
      x,
      y: y + 24,
      to: lead(x),
    });
  }
  const mx = s.mid ? 57 : 0;
  if (s.cubes && !(s.chim === 'on' || s.chim === 'onLit')) notes.push({ text: 'Firelighters', x: 228 + mx, y });
  if (s.chim === 'on' || s.chim === 'onLit') notes.push({ text: 'Chimney', x: 228 + mx, y: 196 });
  if (s.chim === 'ground' || s.chim === 'groundLit') {
    notes.push({ text: 'Chimney on a paver', x: -30, y: GROUND - 150, align: 'start' });
  }
  if (s.chim === 'pour') notes.push({ text: 'Pour', x: 350, y: 140 });
  if (s.food) {
    const piece = PORK_NAMES[s.pork];
    const text =
      s.food === 'tray'
        ? s.wrapped
          ? 'Tray in foil, over the water'
          : 'Tray, foil off'
        : s.wrapped
          ? 'In butcher paper'
          : {
              steakL: 'Sear over the coals',
              steakR: 'Steak on the cool side',
              wingsR: 'Wings on the cool side',
              wingsL: 'Crisp over the coals',
              spatchR: 'Skin up, cool side',
              spatchL: 'Skin down over the coals',
              drumsR: 'Drumsticks, cool side',
              drumsL: 'Drumsticks over the coals',
              marylR: 'Marylands, cool side',
              marylL: 'Marylands over the coals',
              thighsR: 'Thighs, cool side',
              thighsL: 'Thighs over the coals',
              filletsR: 'Fillets, cool side',
              filletsL: 'Fillets over the coals',
              breastR: 'Breast, cool side',
              breastL: 'Breast over the coals',
              tendersR: 'Tenderloins, cool side',
              tendersL: 'Tenderloins over the coals',
              chopsL: s.edge ? 'Fat edge down, over the coals' : 'Chops over the coals',
              chopsR: 'Chops on the cool side',
              ribs: 'Short ribs over the water',
              ribsCut: 'Single ribs over the water',
              chicken: 'Whole chicken',
              cornL: 'Corn over the coals',
              huskL: 'In the husk, over the coals',
              huskR: 'In the husk, cool side',
              porkL: s.edge ? 'Fat edge down, over the coals' : `${piece} over the coals`,
              porkR: `${piece}, cool side`,
              roast: 'Rind up, over the tray',
              bites: 'Belly bites over the water',
              ham: s.ham >= WHOLE_LEG_KG ? 'Whole leg, over the water' : 'Half leg, over the water',
              rind: 'Rind, to blister',
            }[s.food];
    notes.push({ text, x: SIDE_FOOD_X[s.food], y: 206, to: [SIDE_FOOD_X[s.food], 250] });
  }
  return notes;
}

/** Labels for the top view. */
export function topNotes(s: KettleState): NoteSpec[] {
  const notes: NoteSpec[] = [];
  const at = (text: string, [x, y]: [number, number], align?: NoteSpec['align']): NoteSpec => ({ text, x, y, align });
  if (s.coals === 'bank') notes.push(at(s.lit ? 'Hot coals' : 'Unlit coals', [100, 318]));
  if (s.coals === 'b1' || s.coals === 'b2') notes.push(at(s.lit ? 'Hot coals' : 'Coals', [86, 352]));
  if (s.coals === 'snake') {
    notes.push(
      s.burn <= 0
        ? at('Unlit snake', polar(120, 112))
        : at('Burning here', polar(SNAKE_START - s.burn * snakeSweep(s), 112))
    );
    if (s.chunks && s.burn < 0.3) notes.push(at('Cherry chunks', polar(SNAKE_START - 0.25 * snakeSweep(s), 108)));
  }
  if (s.chunks && s.coals === 'b2') notes.push(at('Cherry chunk', [86, 150]));
  if (s.food === 'ham' && s.strips) notes.push(at('Rind', [C + 116, 60]));
  const mx = s.mid ? C - 120 : 0;
  if (s.cubes && !(s.chim === 'on' || s.chim === 'onLit')) notes.push(at('Firelighters', [120 + mx, 246]));
  if (s.chim === 'on' || s.chim === 'onLit')
    notes.push(at(s.mid ? 'Chimney, clear of the snake' : 'Chimney', [120 + mx, 146]));
  if (s.chim === 'ground' || s.chim === 'groundLit') {
    notes.push(at('Chimney: on a paver beside it', [C, s.coals === 'snake' ? 120 : 300]));
  }
  if (s.pan && !s.food) {
    notes.push(
      at(s.pan === 'water' ? 'Water pan' : s.pan === 'dripWater' ? 'Water in the tray' : 'Drip tray', [
        s.pan === 'dripR' ? 302 : C,
        s.pan === 'water' ? 290 : s.pan === 'dripR' ? 302 : 284,
      ])
    );
  }
  const food: Partial<Record<Food, NoteSpec>> = {
    steakL: at('Sear here', [118, 132]),
    steakR: at('Cool side', [292, 266]),
    wingsL: at('Crisp here', [100, 96]),
    wingsR: at('Wings, cool side', [292, 322]),
    spatchL: at('Skin down here', [128, 100]),
    spatchR: at('Cool side', [300, 330]),
    drumsL: at('Over the coals', [107, 112]),
    drumsR: at('Cool side', [297, 330]),
    marylL: at('Over the coals', [113, 130]),
    marylR: at('Cool side', [301, 306]),
    thighsL: at('Over the coals', [107, 112]),
    thighsR: at('Cool side', [297, 330]),
    filletsL: at('Sear here', [110, 112]),
    filletsR: at('Cool side', [298, 330]),
    breastL: at('Sear here', [112, 130]),
    breastR: at('Cool side', [303, 326]),
    tendersL: at('Sear here', [111, 112]),
    tendersR: at('Cool side', [299, 326]),
    chopsL: at('Sear here', [104, 100]),
    chopsR: at('Cool side', [292, 338]),
    huskR: at('Cool side', [308, 306]),
    porkL: at('Sear here', [104, 100]),
    porkR: at('Cool side', [292, 338]),
  };
  if (s.food && food[s.food]) notes.push(food[s.food] as NoteSpec);
  if (s.lid === 'on' && !s.noVentMark) {
    const [x, y] = ventAt(s);
    notes.push(
      s.food === 'ribs' || s.food === 'ribsCut' || s.food === 'bites' || s.food === 'tray'
        ? at('Lid vent above', [282, y], 'start')
        : at('Lid vent above', [x, y - (s.food === 'roast' || s.food === 'ham' || s.food === 'rind' ? 64 : 42)])
    );
  }
  return notes;
}
