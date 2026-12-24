/**
 * Every version, in slideshow order. A listing belongs to the first version whose
 * `pattern` matches its name, so specific names must come before general ones.
 *
 * @typedef {{ name: string, family: 'Zonda' | 'Huayra' | 'Utopia', pattern: RegExp, photos: string[], description: string, specs?: { horsepower: number, built: number } }} Version
 * @type {Version[]}
 */
export const versions = [
  {
    name: 'Huayra Roadster BC',
    family: 'Huayra',
    pattern: /Roadster BC/,
    photos: ['rbc2', 'rbc'],
    description:
      'The open-top Huayra with a fixed wing and a stepped front splitter. Shown with its roof on.',
    specs: { horsepower: 791, built: 40 },
  },
  {
    name: 'Zonda R',
    family: 'Zonda',
    pattern: /Zonda R$/,
    photos: ['zr'],
    description: 'Track only. Covered headlights, huge front channels and a full-width wing.',
  },
  {
    name: 'Utopia',
    family: 'Utopia',
    pattern: /Utopia$/,
    photos: ['u1', 'u3', 'u2'],
    description: 'Smooth and wingless, with two headlights under one curved cover.',
    specs: { horsepower: 864, built: 99 },
  },
  {
    name: 'Huayra Roadster',
    family: 'Huayra',
    pattern: /Huayra Roadster/,
    photos: ['r1', 'r5', 'r3', 'r2', 'r4'],
    description: 'A lift-off roof and doors that open the normal way, not upward.',
    specs: { horsepower: 754, built: 100 },
  },
  {
    name: 'Zonda 760',
    family: 'Zonda',
    pattern: /760|Riviera/,
    photos: ['z760', 'zoli'],
    description: 'Roof scoop, wide arches and a huge fixed wing standing clear of the tail.',
  },
  {
    name: 'Imola',
    family: 'Huayra',
    pattern: /Imola/,
    photos: ['im'],
    description:
      'The wildest Huayra, with a deeply sculpted nose and a roof scoop. Shown: the later Imola Roadster.',
    specs: { horsepower: 827, built: 5 },
  },
  {
    name: 'Huayra BC',
    family: 'Huayra',
    pattern: /Huayra BC/,
    photos: ['hbc'],
    description: 'The lighter, sharper Huayra. Look for the big fixed rear wing.',
    specs: { horsepower: 754, built: 29 },
  },
  {
    name: 'Zonda Tricolore',
    family: 'Zonda',
    pattern: /Tricolore/,
    photos: ['ztri'],
    description: 'Blue carbon with red, white and green stripes over the nose.',
  },
  {
    name: 'Huayra R',
    family: 'Huayra',
    pattern: /Huayra R$/,
    photos: ['hr'],
    description: 'Track only. A V12 without turbos and a fin running down the tail.',
    specs: { horsepower: 838, built: 30 },
  },
  {
    name: 'Utopia Roadster',
    family: 'Utopia',
    pattern: /Utopia Roadster/,
    photos: ['ur'],
    description: 'The Utopia with its roof off. The newest car here.',
    specs: { horsepower: 864, built: 130 },
  },
  {
    name: 'Huayra Tempesta',
    family: 'Huayra',
    pattern: /Tempesta/,
    photos: ['ht2', 'ht'],
    description: 'A Huayra with the later aero and suspension pack. Shown with its tail lifted.',
  },
  {
    name: 'Huayra',
    family: 'Huayra',
    pattern: /Huayra/,
    photos: ['h1', 'h2', 'hv', 'hvr'],
    description: 'Doors that open like wings, slim leaf-shaped mirrors and no fixed wing.',
    specs: { horsepower: 730, built: 100 },
  },
  {
    name: 'Zonda F',
    family: 'Zonda',
    pattern: /Zonda F|Zonda$/,
    photos: ['zf', 'zcin', 'zfcs'],
    description: 'Two round lamps each side with a small one tucked beneath.',
  },
  {
    name: 'Zonda S',
    family: 'Zonda',
    pattern: /Zonda S|Nero/,
    photos: ['zs', 'nero'],
    description: 'The early shape. Low, flat nose and two exposed lamps each side.',
  },
];
