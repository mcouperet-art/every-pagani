/**
 * Every photo on the site.
 *
 * `file` is the name on Wikimedia Commons. The full photo lives in img/<id>.webp.
 * When `studio` is set, c/<id>.webp holds the same car cut out of its background:
 * `ratio` is the width / height of that cut-out and `tint` is the colour of its backdrop.
 *
 * @typedef {{ file: string, author: string, licence: string, studio?: { ratio: number, tint: string } }} Photo
 * @type {Record<string, Photo>}
 */
export const photos = {
  nx1: {
    file: "Pagani Zonda S 7.3 'Nero' (2003) (55674102649)",
    author: 'Charles',
    licence: 'CC0',
  },
  nx2: {
    file: "Pagani Zonda S 7.3 'Nero' (2003) (55674032588)",
    author: 'Charles',
    licence: 'CC0',
  },
  nx3: {
    file: "Pagani Zonda S 7.3 'Nero' (2003) (55674345890)",
    author: 'Charles',
    licence: 'CC0',
  },
  nx4: {
    file: "Pagani Zonda S 7.3 'Nero' (2003) (55673934941)",
    author: 'Charles',
    licence: 'CC0',
  },
  r1: {
    file: '2017 Pagani Huayra Roadster USG26',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 1.843, tint: '#1f2c66' },
  },
  r2: {
    file: '2020 Pagani Huayra Roadster SCD24',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 2.088, tint: '#4c4622' },
  },
  r3: {
    file: '2020 Pagani Huayra Roadster HCC23',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 1.936, tint: '#5a5320' },
  },
  r4: {
    file: 'Pagani Huayra Roadster Blue Illinois',
    author: 'UltraTech66',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 1.682, tint: '#41535f' },
  },
  r5: {
    file: '2019 Pagani Huayra Roadster RHD Rosso Dubai',
    author: 'Calreyn88',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 1.748, tint: '#6c1626' },
  },
  h1: {
    file: '2013 Pagani Huayra LC25',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 2.31, tint: '#5a1a1e' },
  },
  h2: {
    file: '2015 Pagani Huayra SP25',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 2.309, tint: '#6a6258' },
  },
  hv: {
    file: '2013 Pagani Huayra V Edizione SCD24',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 2.41, tint: '#62646a' },
  },
  hvr: {
    file: '2013 Pagani Huayra V Edizione GoT24 low rear',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 2.534, tint: '#4a4c52' },
  },
  ht: { file: 'Pagani Huayra Tempesta (2014) (54804774859)', author: 'Charles', licence: 'CC0' },
  hbc: {
    file: '2017 Pagani Huayra BC Tempesta',
    author: 'Calreyn88',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 2.42, tint: '#5b5449' },
  },
  rbc: {
    file: '2021 Pagani Huayra BC Roadster SP25',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 1.567, tint: '#5c4a42' },
  },
  rbc2: {
    file: '2021 Pagani Huayra BC Roadster',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 1.479, tint: '#5b4640' },
  },
  hr: {
    file: '2022 Pagani Huayra R in Matte Exposed Carbon (no. 232), front left',
    author: 'Mr.choppers',
    licence: 'CC BY-SA 3.0',
    studio: { ratio: 2.051, tint: '#2f466e' },
  },
  im: {
    file: '2024 Pagani Huayra Imola Roadster',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 2.219, tint: '#7d7154' },
  },
  ht2: {
    file: 'Pagani Huayra Tempesta (2014) (54804781338)',
    author: 'Charles',
    licence: 'CC0',
    studio: { ratio: 1.065, tint: '#1a4a80' },
  },
  u1: {
    file: '2024 Pagani Utopia LC25',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 2.183, tint: '#8f4510' },
  },
  u2: {
    file: '2024 Pagani Utopia MF',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 1.979, tint: '#22306a' },
  },
  u3: {
    file: 'Silver Pagani Utopia FOS25',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 2.319, tint: '#2c5060' },
  },
  ur: {
    file: '2025 Pagani Utopia Roadster Midas',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 2.606, tint: '#6b5a30' },
  },
  zs: {
    file: '2002 Pagani Zonda C12 S SP22',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 1.973, tint: '#6e5a50' },
  },
  nero: {
    file: '2003 Pagani Zonda Nero',
    author: 'Calreyn88',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 1.829, tint: '#3d4148' },
  },
  zf: {
    file: '2007 Pagani Zonda F',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 1.632, tint: '#1e2c60' },
  },
  zfcs: { file: '2007 Pagani Zonda F CS', author: 'MrWalkr', licence: 'CC BY-SA 4.0' },
  zr: {
    file: 'Pagani Zonda R (54360962420)',
    author: 'Alexandre Prevot',
    licence: 'CC BY-SA 2.0',
    studio: { ratio: 1.513, tint: '#4a4026' },
  },
  z760: {
    file: 'Pagani Zonda 760 PS',
    author: 'Bryan S',
    licence: 'CC BY-SA 2.0',
    studio: { ratio: 2.268, tint: '#1d4fae' },
  },
  zoli: {
    file: '2016 Pagani Zonda 760 Oliver Evolution ‘Hermes Edition’',
    author: 'Calreyn88',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 2.248, tint: '#565b62' },
  },
  ztri: {
    file: '2010-Pagani-Zonda-Tricolore-4',
    author: 'DomiD19',
    licence: 'CC BY-SA 3.0',
    studio: { ratio: 2.053, tint: '#173c66' },
  },
  zcin: {
    file: '2010 Pagani Zonda Cinque Roadster SCD26',
    author: 'MrWalkr',
    licence: 'CC BY-SA 4.0',
    studio: { ratio: 2.29, tint: '#5a4440' },
  },
};
