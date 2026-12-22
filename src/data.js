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
  columns: [3683, 3800, 3917], // centre of each column (3 objects per shelf)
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
  { id: 'bathroom-sink-1', src: 'bathroom_sink', room: 'bathroom', x: 2902, y: 418, h: 150 },
  { id: 'pantry-frame-1', src: 'kitchen_frame', room: 'pantry', x: 3455, y: 262, h: 90 },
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
  { id: 'bedroom-floor', room: 'bedroom', x: 1992, y: 547, h: 36 }, // to the right of the bedside table
  { id: 'bedroom-bedpost', room: 'bedroom', x: 1827, y: 523, h: 67 }, // hangs from the foot of the bed by its string
  { id: 'bedroom-drawers-top', room: 'bedroom', x: 2210, y: 359, h: 49 },
  // free spots for objects visitors add during the session
  { id: 'kitchen-shared', room: 'kitchen', x: 607, y: 168, h: 40 },
  { id: 'entrance-shared', room: 'entrance', x: 1540, y: 374, h: 40 },
  { id: 'bedroom-shared', room: 'bedroom', x: 2462, y: 184, h: 46 },
  { id: 'bathroom-shared', room: 'bathroom', x: 2752, y: 272, h: 36 },
  { id: 'bathroom-mirror', room: 'bathroom', x: 2902, y: 250, h: 88 }, // the broken mirror above the sink
  ...[0, 1, 2].flatMap((section) => [0, 1, 2].map((shelf) => shelfSpot(section, shelf))),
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
    spot: 'bedroom-bedpost',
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
    spot: 'pantry-s3-1',
    illustration: 'wrong_salt-1',
    photo: 'salt-ai-1.jpg',
    askedIn: 'Italian',
    title: 'Never spill the salt · try 1',
    titleOriginal: 'Non rovesciare il sale',
    language: 'Italian',
    feedback:
      'It got the Italian Sunday lunch and the old glass saliera, but nobody throws the salt over their shoulder. The ritual is missing.',
    storyOf: 'salt',
    by: 'Karina',
  },
  {
    id: 'salt-try-2',
    spot: 'pantry-s3-1',
    illustration: 'wrong_salt-2',
    photo: 'salt-ai-2.jpg',
    askedIn: 'English',
    title: 'Never spill the salt · try 2',
    titleOriginal: 'Non rovesciare il sale',
    language: 'Italian',
    feedback:
      'Closer to my story, but the grandma sprinkles the salt in front of her face instead of over her left shoulder. And in my memory it was me who threw it, not her.',
    storyOf: 'salt',
    by: 'Karina',
  },
  // Our week 7 experiments: the same story asked in its own language and in English
  ...[
    ['ff-pt-1', 'pantry-s1-1', 'flip', 'Portuguese', 'It shows feet wearing flip-flops on a bed, and no flip-flop is upside down. The Portuguese text was also too long for the model, so the end of the last word, “crianças”, got cut off.'],
    ['ff-en-1', 'pantry-s2-1', 'flip', 'English', 'Empty flip-flops on the floor, closer to what I described, but they are the right way up.'],
    ['pear-yue', 'pantry-s1-2', 'pear', 'Cantonese', 'I didn’t just get a pear: it added a couple, a kitchen and a sense of tension I didn’t ask for. You can see they look uneasy, but you can’t tell that 分梨 (sharing a pear) and 分離 (separating) sound the same.'],
    ['pear-en', 'pantry-s2-2', 'pear', 'English', 'Almost the same picture: a couple at a kitchen table, looking down at the pear cut in half. The pear is there, but the wordplay is lost.'],
    ['ink-bn', 'pantry-s3-2', 'ink', 'Bangla', 'It shows the act clearly, a black mark being put behind a child’s ear, but with a pin-like applicator. Traditionally the mark is dabbed on gently with a fingertip.'],
    ['ink-en', 'pantry-s1-3', 'ink', 'English', 'Less clear. There is a black mark, but it is closer to the neck than behind the earlobe.'],
    ['ff-pt-2', 'pantry-s2-3', 'flip', 'Portuguese', 'Feet in flip-flops on a pink floor, and it looks like a cartoon. In Portuguese the AI gets a person wearing them, and no flip-flop is upside down.'],
    ['ff-en-2', 'pantry-s3-3', 'flip', 'English', 'It looks like a bedroom with a wardrobe, closer to my description, but the flip-flops are the right way up. Nothing about what it means: the mother, the fear, my great-grandmother.'],
  ].map(([id, spot, story, askedIn, feedback]) => ({
    id: `wrong-${id}`, spot, illustration: `wrong_${id}`, photo: `wrong-${id}.jpg`, askedIn, feedback, right: false,
    ...{
      flip: { title: 'Turn the flip-flop over', titleOriginal: 'Chinelo virado', language: 'Portuguese', by: 'Alessandro', storyOf: 'flip-flops' },
      pear: { title: 'Don’t share a pear', titleOriginal: '唔好分梨', language: 'Cantonese', by: 'Michi', storyOf: 'pear' },
      ink: { title: 'The black ink mark', titleOriginal: 'কালো টিপ', language: 'Bangla', by: 'Saaran' },
    }[story],
  })),
];

// Stories for the objects that were placeholders. Week 6 stories from the group (told in
// English for now; the original-language versions can replace them), Karina's umbrella,
// a flatmate's mirror, and a few found on the web.
const MORE = {
  clock: {
    photo: 'clock.jpg',
    title: 'Never give a clock as a gift', language: 'English', by: 'Michi',
    original: 'In Cantonese, “giving a clock” (送鐘, sung zung) sounds exactly like “attending a funeral” (送終), especially a son attending his father’s funeral. So a clock is never given as a present.',
  },
  bowl: {
    photo: 'bowl.jpg',
    title: 'Leftover grains of rice', language: 'English', by: 'Michi',
    original: 'Children may be told that every grain of rice they leave in their bowl will leave a mark on their future spouse’s face. The saying is used to teach them not to waste food.',
  },
  mug: {
    photo: 'mug.jpg',
    title: 'Never have mango with milk', language: 'English', by: 'Alessandro',
    original: 'In Brazil, people used to say that mango with milk (manga com leite) makes you ill, or can even kill you. The story is often linked to plantation times.',
  },
  umbrella: {
    photo: 'umbrella.jpg',
    title: 'Never open an umbrella indoors', titleOriginal: 'Non aprire l’ombrello in casa', language: 'Italian', by: 'Karina',
    original: 'In Italia l’ombrello non si apre mai in casa, perché porta sfortuna. È una superstizione che si trova in tanti paesi. Qualcuno dice che sia nata con i grandi ombrelli a molla dell’Ottocento, che aprendosi in una stanza piccola potevano ferire qualcuno.',
    translation: 'In Italy you never open an umbrella indoors, because it brings bad luck. It’s a superstition found in many countries. Some say it began with the big spring-loaded umbrellas of the 1800s, which could hurt someone when opened in a small room.',
  },
  mirror: {
    photo: 'mirror.jpg',
    title: 'Look in the mirror when you come back', language: 'English', by: 'a friend from Ukraine',
    original: 'In Ukrainian folk belief, going back home after you have already left is a bad omen. It could break your good luck, throw you off your path or invite misfortune. Mirrors, meanwhile, had an almost magical meaning: they were thought to reflect not only how a person looks, but also their energy.\n\nThat is why, if you had to go back, you looked in the mirror and stuck your tongue out at yourself. The gesture was meant to trick the bad omen, ward off negative energy and leave any misfortune behind.\n\nBut the most interesting part is the gesture itself. Sticking your tongue out at your reflection is almost like making fun of superstition, as if you were telling fate: “Not today! I’m in control!”',
  },

  board: {
    photo: 'board.jpg',
    title: 'Never leave the bread upside down', language: 'English', source: 'web', from: 'French tradition',
    original: 'In France, a loaf is never left upside down on the bread board or the table. The story goes that in the Middle Ages the baker turned one loaf over to keep it for the executioner, so nobody else would touch it. An upside-down loaf still brings bad luck to the house.',
  },
  teapot: {
    photo: 'teapot.jpg',
    title: 'Keep the lid on the teapot', language: 'English', source: 'web', from: 'English tradition',
    original: 'In England, they say that if you brew a pot of tea and leave the lid off, a stranger will come knocking at the door.',
  },
  gourd: {
    photo: 'gourd.jpg',
    title: 'A gourd by the bed', language: 'English', source: 'web', from: 'Chinese tradition',
    original: 'In Chinese homes, a dried bottle gourd (葫芦, hu lu, or wu lou in Cantonese) is hung by the bed to keep illness away. Gourds once held medicine, so it is believed to absorb sickness and bad energy. Its name also sounds like 福禄 (fu lu): fortune and a long life.',
  },
  pot: {
    photo: 'pot.jpg',
    title: 'Stir the pot clockwise', language: 'English', source: 'web', from: 'Celtic and Northern European tradition',
    original: 'A pot is stirred clockwise, the way the sun moves. Stirring it the other way, “widdershins”, was said to bring bad luck to the house.',
  },
};
STORIES.forEach((s) => { if (MORE[s.id]) Object.assign(s, MORE[s.id], { pending: false }); });
STORIES.push({
  id: 'broken-mirror', spot: 'bathroom-mirror', illustration: 'obj_broken-mirror', photo: 'broken-mirror.jpg',
  title: 'Seven years of bad luck', language: 'English', source: 'web', from: 'Ancient Rome',
  original: 'Breaking a mirror brings seven years of bad luck. The number is often traced back to the ancient Romans, who believed that life renewed itself every seven years.',
});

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
  'salt-try-1': 43, 'salt-try-2': 56, 'wrong-ff-pt-1': 52, 'wrong-ff-pt-2': 52, 'wrong-ff-en-1': 52, 'wrong-ff-en-2': 40,
  'wrong-pear-yue': 49, 'wrong-pear-en': 49, 'wrong-ink-bn': 52, 'wrong-ink-en': 36,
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
export const PANTRY_SPOTS = [0, 1, 2].flatMap((section) => [1, 2, 3].map((shelf) => `pantry-s${section + 1}-${shelf}`));
