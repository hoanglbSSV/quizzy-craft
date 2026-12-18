import { buildWkShorts } from '../../../../documentary/tools/build-wk-shorts.mjs';

const corrections = {
  v029: [['im', 'dem'], ['G -Cans.', 'G-Cans.']],
  v032: [['Gas -Turbinen', 'Gasturbinen'], ['25 Meter Schwimmbecken,', '25-Meter-Schwimmbecken,']],
  v038: [['Hokkaido', 'Hokkaidō'], ['Kyushu.', 'Kyūshū.']],
  v039: [['Tokaido Shinkansen', 'Tōkaidō-Shinkansen']],
  v040: [['Sei es Momente', 'Seismometer']],
  v059: [['2020', '']],
  v074: [['3 ,9', '3,9']],
  v075: [['Lehren.', 'leeren.']],
  v081: [['gehen', 'geh'], ['einem', 'einen'], ['Kombini.', 'Konbini.'], ['55 .000', '55.000']],
  v082: [['7 -Eleven', '7-Eleven']],
  v083: [['Bento -Boxen', 'Bento-Boxen'], ['–', ''], ['Strom -', 'Strom-']],
  v084: [['Mein -Nambar -Karte', 'My-Number-Karte']],
};
const numbers = [
  ['Fünf', '5'], ['siebzig', '70'], ['sechs', '6'],
  ['hundertsiebenundsiebzig', '177'], ['achtzig', '80'], ['fünfundzwanzig', '25'],
  ['Neunundfünfzig', '59'], ['fünfhundert', '500'], ['zweihundert', '200'],
  ['neunzehnhundertvierundsechzig', '1964'], ['zweitausendelf', '2011'],
  ['zweitausendzwanzig', '2020'], ['zweitausendeinundzwanzig', '2021'],
  ['zweitausendvierundzwanzig', '2024'], ['tausend', '1000'],
  ['zweitausenddreiundzwanzig', '2023'], ['neun', '9'], ['dreikommaneun', '3,9'],
  ['zweitausendfünfzehn', '2015'], ['fünfundfünfzigtausend', '55.000'],
  ['neunzehnhundertvierundsiebzig', '1974'],
];

buildWkShorts('japan', {
  corrections,
  numbers,
  terrainScript: 'scripts/weltkompass/japan/graphics/shorts-terrain.js',
});
