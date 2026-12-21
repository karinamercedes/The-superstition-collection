// World units: one wall is 1000 wide, the strip is 560 tall.
// Floor baseline (where furniture stands) is y = 505. Items are placed by
// their horizontal centre (x) and their bottom edge (y), with a height (h).
export const WALL = 1000;
export const WALLS = 4;
export const WORLD_W = 4300;
export const WORLD_H = 560;
export const CEILING = 66;
export const SKIRTING = 470;
export const FLOOR = 505;

export const TOP = 38; // hanging things start from the middle of the ceiling band

export const ROOMS = [
  { id: 'kitchen', name: 'Kitchen', from: 0, to: 1000 },
  { id: 'entrance', name: 'Entrance', from: 1000, to: 1600 },
  { id: 'bedroom', name: 'Bedroom', from: 1600, to: 2650, label: 2300 },
  { id: 'bathroom', name: 'Bathroom', from: 2650, to: 3300, label: 2850 },
  { id: 'pantry', name: 'The pantry', from: 3300, to: 4300 },
];

// A single line between rooms (0 and 4300 are the same place on the loop).
export const DIVIDERS = [0, 1000, 1600, 2650, 3300, 4300];

// The pantry: a kitchen cupboard with two glass doors, 4 columns × 3 shelves.
// Drawn in code (Cupboard.jsx). Same size as the glass-door mock-up.
export const PANTRY = {
  left: 3610,
  top: 96,
  width: 380,
  height: 409,
  columns: [3668, 3756, 3844, 3932], // centre of each column
  shelves: [240, 358, 476], // where objects stand on each shelf
};

const hang = (h) => TOP + h; // bottom of an item hanging from the ceiling band

// Fixtures and furniture. Drawn in this order (later items sit in front).
export const ITEMS = [
  // Kitchen
  { id: 'kitchen-hood-1', src: 'kitchen_hood', room: 'kitchen', x: 340, y: hang(165), h: 165 },
  { id: 'kitchen-window-1', src: 'bedroom_window', room: 'kitchen', x: 140, y: 282, h: 150 },
  { id: 'kitchen-sink-unit-1', src: 'kitchen_sink-unit', room: 'kitchen', x: 140, y: FLOOR, h: 204 },
  { id: 'kitchen-hob-unit-1', src: 'kitchen_hob-unit', room: 'kitchen', x: 340, y: FLOOR, h: 158 },
  { id: 'kitchen-cupboard-1', src: 'kitchen_cupboard', room: 'kitchen', x: 477, y: FLOOR, h: 151 },
  { id: 'kitchen-shelf-1', src: 'shared_shelf', room: 'kitchen', x: 575, y: 200, h: 36 },
  { id: 'kitchen-shelf-2', src: 'shared_shelf', room: 'kitchen', x: 575, y: 278, h: 36 },
  { id: 'kitchen-lamp-1', src: 'shared_lamp-pendant', room: 'kitchen', x: 780, y: hang(150), h: 150 },
  { id: 'kitchen-chair-1', src: 'shared_chair', room: 'kitchen', x: 640, y: 518, h: 157, flip: true },
  { id: 'kitchen-chair-2', src: 'shared_chair', room: 'kitchen', x: 920, y: 518, h: 157 },
  { id: 'kitchen-table-1', src: 'kitchen_table', room: 'kitchen', x: 780, y: 515, h: 129 },

  // Entrance: plant, door + mat, hooks + umbrella, console + mirror
  { id: 'entrance-plant-1', src: 'entrance_plant', room: 'entrance', x: 1068, y: 495, h: 125 },
  { id: 'entrance-door-1', src: 'entrance_door', room: 'entrance', x: 1300, y: 478, h: 300 },
  { id: 'entrance-mat-1', src: 'entrance_mat', room: 'entrance', x: 1300, y: 546, h: 65 },
  { id: 'entrance-hooks-1', src: 'entrance_hooks', room: 'entrance', x: 1108, y: 306, h: 132 },
  { id: 'entrance-console-1', src: 'entrance_console', room: 'entrance', x: 1492, y: 486, h: 116 },
  { id: 'entrance-key-bowl-1', src: 'entrance_key-bowl', room: 'entrance', x: 1492, y: 374, h: 16 },

  // Bedroom
  { id: 'bedroom-frame-1', src: 'kitchen_frame', room: 'bedroom', x: 1755, y: 298, h: 118 },
  { id: 'bedroom-bed-1', src: 'bedroom_bed', room: 'bedroom', x: 1755, y: 512, h: 168 },
  { id: 'bedroom-bedside-1', src: 'bedroom_bedside', room: 'bedroom', x: 1915, y: FLOOR, h: 95 },
  { id: 'bedroom-lamp-table-1', src: 'bedroom_lamp-table', room: 'bedroom', x: 1915, y: 414, h: 69 },
  { id: 'bedroom-lamp-1', src: 'shared_lamp-pendant', room: 'bedroom', x: 2015, y: hang(135), h: 135 },
  { id: 'bedroom-drawers-1', src: 'bedroom_drawers', room: 'bedroom', x: 2170, y: FLOOR, h: 148 },
  { id: 'bedroom-window-1', src: 'bedroom_window', room: 'bedroom', x: 2170, y: 296, h: 145 },
  { id: 'bedroom-wardrobe-1', src: 'bedroom_wardrobe', room: 'bedroom', x: 2462, y: FLOOR, h: 322 },

  // Bathroom
  { id: 'bathroom-light-1', src: 'bathroom_light', room: 'bathroom', x: 2975, y: CEILING + 10, h: 42 },
  { id: 'bathroom-shelf-1', src: 'shared_shelf', room: 'bathroom', x: 2752, y: 300, h: 30 },
  { id: 'bathroom-toilet-1', src: 'bathroom_toilet', room: 'bathroom', x: 2752, y: FLOOR, h: 165 },
  { id: 'bathroom-mirror-1', src: 'bathroom_mirror', room: 'bathroom', x: 2902, y: 250, h: 88 },
  { id: 'bathroom-sink-1', src: 'bathroom_sink', room: 'bathroom', x: 2902, y: 418, h: 150 },
  { id: 'pantry-frame-1', src: 'kitchen_frame', room: 'pantry', x: 3372, y: 262, h: 90 },
  { id: 'pantry-plant-1', src: 'entrance_plant', room: 'pantry', x: 4228, y: 510, h: 125 },
  { id: 'bathroom-bathtub-1', src: 'bathroom_bathtub', room: 'bathroom', x: 3140, y: FLOOR, h: 343 },
];

const shelfSpot = (section, shelf) => ({
  id: `pantry-s${section + 1}-${shelf + 1}`,
  room: 'pantry',
  section: section + 1,
  x: PANTRY.columns[section],
  y: PANTRY.shelves[shelf],
  h: 62,
  archive: 'pantry',
});

// Story spots: every coloured object is a spot. Stories in one spot take turns.
export const SPOTS = [
  { id: 'kitchen-counter-board', room: 'kitchen', x: 82, y: 355, h: 67 },
  { id: 'kitchen-hob', room: 'kitchen', x: 326, y: 349, h: 49 },
  { id: 'kitchen-cupboard-top', room: 'kitchen', x: 477, y: 355, h: 56 },
  { id: 'kitchen-shelf-1-left', room: 'kitchen', x: 543, y: 168, h: 34 },
  { id: 'kitchen-shelf-1-right', room: 'kitchen', x: 607, y: 168, h: 41 },
  { id: 'kitchen-shelf-2', room: 'kitchen', x: 575, y: 246, h: 27 },
  { id: 'kitchen-table-left', room: 'kitchen', x: 745, y: 388, h: 29 },
  { id: 'kitchen-table-right', room: 'kitchen', x: 812, y: 389, h: 45 },
  { id: 'entrance-umbrella', room: 'entrance', x: 1148, y: 490, h: 116 },
  { id: 'entrance-wall-mirror', room: 'entrance', x: 1492, y: 300, h: 125 },
  { id: 'bedroom-floor', room: 'bedroom', x: 1835, y: 545, h: 36 },
  { id: 'bedroom-bed-foot', room: 'bedroom', x: 1982, y: 522, h: 67 },
  { id: 'bedroom-drawers-top', room: 'bedroom', x: 2210, y: 359, h: 49 },
  // free spots for objects visitors add during the session
  { id: 'kitchen-shared', room: 'kitchen', x: 607, y: 168, h: 40 },
  { id: 'entrance-shared', room: 'entrance', x: 1540, y: 374, h: 40 },
  { id: 'bedroom-shared', room: 'bedroom', x: 2462, y: 184, h: 46 },
  { id: 'bathroom-shared', room: 'bathroom', x: 2752, y: 272, h: 36 },
  ...[0, 1, 2, 3].flatMap((section) => [0, 1, 2].map((shelf) => shelfSpot(section, shelf))),
].map((s) => ({ archive: 'house', ...s }));

const pending = (id, spot, illustration, title) => ({ id, spot, illustration, title, pending: true });

// Seed stories. `original` is the contributor's own words; `translation` is
// labelled as a translation in the card.
export const STORIES = [
  {
    id: 'pear',
    spot: 'kitchen-table-right',
    illustration: 'obj_pear',
    photo: 'pear.jpg',
    title: "Don't share a pear",
    titleOriginal: '唔好分梨',
    language: 'Cantonese',
    original:
      '喺廣東話入面，「分梨」（fan1 lei4）即係將個梨切開，一齊分嚟食，同「分離」（fan1 lei4），即係「分開」，讀音一模一樣。所以有啲人覺得，兩個人分一個梨食唔吉利，怕第時會分開。',
    translation:
      'In Cantonese, 分梨 (fan1 lei4), meaning “to split a pear to share,” sounds exactly like 分離 (fan1 lei4), meaning “to separate.” That’s why sharing a pear is thought to bring bad luck to a relationship.',
    by: 'Michi',
  },
  {
    id: 'salt',
    spot: 'kitchen-table-left',
    illustration: 'obj_salt',
    photo: 'salt.jpg',
    title: 'Never spill the salt',
    titleOriginal: 'Non rovesciare il sale',
    language: 'Italian',
    original:
      'In Italia rovesciare il sale porta sfortuna. Per rimediare, prendi un pizzico di sale con la mano destra e lo butti dietro la spalla sinistra, negli occhi del diavolo che ti sta alle spalle. Il sale non si passa mai di mano in mano: si appoggia sul tavolo. L’ho imparato da mia nonna, a un pranzo della domenica, quando ero alle elementari.',
    translation:
      'In Italy, spilling salt brings bad luck. To undo it, you take a pinch with your right hand and throw it over your left shoulder, into the eyes of the devil standing behind you. You never pass salt hand to hand: you set it down on the table instead. I learned this from my grandma, at a Sunday lunch, when I was in primary school.',
    by: 'Karina',
  },
  {
    id: 'flip-flops',
    spot: 'bedroom-floor',
    illustration: 'obj_flip-flops',
    photo: 'flip-flops.jpg',
    title: 'Turn the flip-flop over',
    titleOriginal: 'Chinelo virado',
    language: 'Portuguese',
    original:
      'Um chinelo de dedo virado de cabeça para baixo no chão do quarto, ao lado da cama. No Brasil, dizem que chinelo virado faz a mãe morrer, então a gente desvira na hora. Minha bisavó contava isso pra gente quando éramos crianças.',
    translation:
      'A flip-flop lying upside down on a bedroom floor, next to the bed. In Brazil, people say an upside-down flip-flop can make your mother die, so you turn it back over straight away. My great-grandmother used to tell us this when we were kids.',
    by: 'Alessandro',
  },
  {
    id: 'clay-pot',
    spot: 'kitchen-cupboard-top',
    illustration: 'obj_clay-pot',
    photo: 'clay-pot.jpg',
    title: 'The clay water pot',
    language: 'English',
    original:
      'In Bengali homes, a clay water pot sits in the corner of the kitchen, near the groceries and other natural ingredients. Bangladesh grew from farming villages, where water was carried to and from home in pots like this, so a pot of water in the house means abundance and fertility: what every household should have. In my house it stood on the floor, always there, like a lamp or a mirror.',
    by: 'Saaran',
  },
  {
    id: 'gourd',
    spot: 'bedroom-bed-foot',
    illustration: 'obj_gourd',
    photo: null,
    title: 'The gourd',
    pending: true,
  },
  {
    id: 'clock',
    spot: 'bedroom-drawers-top',
    illustration: 'obj_clock',
    photo: null,
    title: 'The clock',
    pending: true,
  },

  pending('board', 'kitchen-counter-board', 'kitchen_board', 'The chopping board'),
  pending('pot', 'kitchen-hob', 'kitchen_pot', 'The cooking pot'),
  pending('mug', 'kitchen-shelf-1-left', 'kitchen_mug', 'The mug'),
  pending('teapot', 'kitchen-shelf-1-right', 'kitchen_teapot', 'The teapot'),
  pending('bowl', 'kitchen-shelf-2', 'kitchen_bowl', 'The bowl'),
  pending('umbrella', 'entrance-umbrella', 'entrance_umbrella-stand', 'The umbrella'),
  pending('mirror', 'entrance-wall-mirror', 'bedroom_mirror', 'The mirror'),

  // Pantry: images the AI got wrong, kept with the visitor's consent and feedback.
  {
    id: 'salt-try-1',
    spot: 'pantry-s1-2',
    illustration: 'obj_salt',
    photo: 'salt-ai-1.jpg',
    title: 'Never spill the salt · try 1',
    titleOriginal: 'Non rovesciare il sale',
    language: 'Italian',
    feedback:
      'It got the Italian Sunday lunch and the old glass saliera, but nobody throws the salt over their shoulder. The ritual is missing.',
    storyOf: 'salt',
  },
  {
    id: 'salt-try-2',
    spot: 'pantry-s1-2',
    illustration: 'obj_salt',
    photo: 'salt-ai-2.jpg',
    title: 'Never spill the salt · try 2',
    titleOriginal: 'Non rovesciare il sale',
    language: 'Italian',
    feedback:
      'Closer to my story, but the grandma sprinkles the salt in front of her face instead of over her left shoulder. And in my memory it was me who threw it, not her.',
    storyOf: 'salt',
  },
  // placeholders, so the cupboard shows how a full AI wrong collection looks
  ...[
    ['umbrella', 'pantry-s1-1', 'entrance_umbrella-stand', 'The umbrella'],
    ['mug', 'pantry-s2-1', 'kitchen_mug', 'The mug'],
    ['clock', 'pantry-s3-1', 'obj_clock', 'The clock'],
    ['mirror', 'pantry-s4-1', 'bedroom_mirror', 'The mirror'],
    ['teapot', 'pantry-s2-2', 'kitchen_teapot', 'The teapot'],
    ['pear', 'pantry-s3-2', 'obj_pear', 'The pear'],
    ['gourd', 'pantry-s4-2', 'obj_gourd', 'The gourd'],
    ['pot', 'pantry-s1-3', 'kitchen_pot', 'The cooking pot'],
    ['clay-pot', 'pantry-s2-3', 'obj_clay-pot', 'The clay water pot'],
    ['flip-flops', 'pantry-s3-3', 'obj_flip-flops', 'The flip-flop'],
    ['board', 'pantry-s4-3', 'kitchen_board', 'The chopping board'],
    ['bowl', 'pantry-s4-1', 'kitchen_bowl', 'The bowl'], // waits off the shelves until a spot changes
  ].map(([id, spot, illustration, title]) => ({ id: `wrong-${id}`, spot, illustration, title, pending: true, right: false })),
];

export const CYCLE_MS = 3500; // half a turn: the two kitchen groups take turns to move
export const PANTRY_MS = CYCLE_MS; // the pantry changes one shelf spot at the same pace

// Vertical sections: like one directional speaker each, a section shows at most
// one object at a time. The kitchen opens with the mug, the pot, the clay pot and
// the pear; the next object in a section replaces the last straight away. Forever.
export const KITCHEN = {
  sections: [
    { id: 'table', cycle: ['pear:kitchen-table-right', 'salt:kitchen-table-left'], start: 0 },
    { id: 'sink', cycle: ['mug:kitchen-counter-board', 'board:kitchen-counter-board'], start: 0 },
    { id: 'shelves', cycle: ['clay-pot:kitchen-cupboard-top', 'bowl:kitchen-shelf-2'], start: 0, shared: 'kitchen-shared' },
    { id: 'hob', cycle: ['pot:kitchen-hob', 'teapot:kitchen-hob'], start: 0 },
  ],
};

// Natural height of each moving object, and the most a spot can hold.
export const SIZES = { salt: 29, pear: 45, bowl: 27, mug: 34, teapot: 41, 'clay-pot': 46, board: 64, pot: 46 };
// Heights on the pantry shelves (a column is about 88px wide)
Object.assign(SIZES, {
  'salt-try-1': 38, 'salt-try-2': 38, 'wrong-umbrella': 76, 'wrong-mug': 46, 'wrong-clock': 56, 'wrong-mirror': 64,
  'wrong-teapot': 46, 'wrong-pear': 50, 'wrong-gourd': 62, 'wrong-pot': 46, 'wrong-clay-pot': 51, 'wrong-flip-flops': 34, 'wrong-board': 62, 'wrong-bowl': 36,
});
export const SPOT_MAX = { 'kitchen-shelf-2': 34, 'kitchen-shelf-1-left': 48, 'kitchen-shelf-1-right': 48 };

// Vertical sections of every room (the x where each section ends). Like one
// directional speaker each: a section shows one object at a time.
export const SECTION_BOUNDS = {
  kitchen: [[240, 'sink'], [420, 'hob'], [680, 'shelves'], [1000, 'table']],
  entrance: [[1200, 'left'], [1400, 'door'], [1600, 'console']],
  bedroom: [[1850, 'bed'], [2050, 'bedside'], [2300, 'drawers'], [2650, 'wardrobe']],
  bathroom: [[2830, 'toilet'], [3000, 'sink'], [3300, 'bath']],
};
// How tall a visitor's object is drawn, from its real height. The house exaggerates
// small things so they can be seen (a 10cm mug is 34px) while big ones keep their
// proportion to the furniture (a 2m wardrobe is about 300px, a door about 280px).
// A gentle curve joins the two. The object never reaches above the ceiling.
export function visitorHeight(cm, surfaceY) {
  const h = cm > 0 ? 6.4 * cm ** 0.727 : 46;
  return Math.round(Math.max(26, Math.min(h, surfaceY - CEILING - 8)));
}

export const sectionOf = (room, x) => (SECTION_BOUNDS[room] || []).find(([end]) => x < end)?.[1];

// The surfaces the AI can put a visitor's object on, room by room. The object
// sits on the existing furniture and takes over that section.
export const PLACES = {
  kitchen: { table: [780, 389], counter: [82, 355], hob: [326, 349], cupboard: [477, 355], shelf: [575, 246], floor: [560, 545] },
  entrance: { console: [1540, 374], hook: [1108, 300], floor: [1230, 545] },
  bedroom: { bed: [1755, 418], 'bedside table': [1945, 414], drawers: [2140, 359], wardrobe: [2462, 184], floor: [2030, 545] },
  bathroom: { shelf: [2752, 272], sink: [2870, 312], floor: [3020, 545] },
};

// Where a newly shared object goes, by the room the AI picks for it (fallback).
export const SHARED_SPOT = {
  kitchen: 'kitchen-shared',
  entrance: 'entrance-shared',
  bedroom: 'bedroom-shared',
  bathroom: 'bathroom-shared',
};
export const PANTRY_SPOTS = [0, 1, 2, 3].flatMap((section) => [1, 2, 3].map((shelf) => `pantry-s${section + 1}-${shelf}`));
