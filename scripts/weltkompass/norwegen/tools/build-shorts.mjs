import { buildWkShorts } from '../../../../documentary/tools/build-wk-shorts.mjs';

// Small spelling and token-boundary corrections to the existing ASR.
// A replacement for multiple tokens uses their complete measured interval.
const corrections = {
  v012: [['Lerdal', 'Lærdal'], ['Auerland.', 'Aurland.'], ['Lerdals -Tunnel', 'Lærdalstunnel'], ['24 ,51', '24,51'], ['km.', 'Kilometer.']],
  v014: [['Meerenghe', 'Meerenge'], ['in', 'im'], ['Eiksund -Tunnel', 'Eiksundtunnel']],
  v015: [['Rockfast', 'Rogfast'], ['Bokna Fjord.', 'Boknafjord.'], ['Rampten', 'Rampen']],
  v017: [['Land des Inneren', 'Landesinneren'], ['Rucan', 'Rjukan'], ['Berghänne.', 'Berghänge.']],
  v019: [['Laufe', 'Lauf'], ['den selben', 'denselben']],
  v020: [['Rükern', 'Rjukan']],
  v036: [['%', 'Prozent']],
  v037: [['wasserfrei', 'Wasser'], ['geben.', 'freigeben.']],
  v039: [['88 ,9', '88,9'], ['%', 'Prozent']],
  v077: [['Longierbühnen', 'Longyearbyen'], ['Platerberget', 'Platåberget'], ['Kalen', 'kahlen']],
  v078: [['1 ,2', '1,2']],
  v097: [['Nobles', 'Nobels']],
  v098: [['Edin Burrus', 'Edinburghs'], ['Königs -Pinguin', 'Königspinguin'], ['Olaf', 'Olav'], ['Ehren -Maskottchen', 'Ehrenmaskottchen']],
  v100: [['betroffen', 'getroffen']],
};
const numbers = [
  ['vierundzwanzig Komma fünf eins', '24,51'], ['zweihundertsiebenundachtzig', '287'],
  ['dreihundertzweiundneunzig', '392'], ['zweitausenddreizehn', '2013'], ['vierhundertfünfzig', '450'],
  ['zweitausendvierundzwanzig', '2024'], ['achtundneunzig', '98'], ['tausend', '1000'],
  ['achtundachtzig Komma neun', '88,9'], ['achtzehn', '18'], ['eins Komma zwei', '1,2'],
  ['zehnten', '10.'], ['den Dritten', 'III'], ['zweitausenddreiundzwanzig', '2023'],
];
const sourceNames = [
  ['?i?n n?m 2024', 'Stromstatistik 2024'],
  ['Qu?n l? h? ch?a', 'Speicherbewirtschaftung'],
  ['B?o c?o 2024', 'Jahresbericht 2024'],
];

buildWkShorts('norwegen', { corrections, numbers, sourceNames });
