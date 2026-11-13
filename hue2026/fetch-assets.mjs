// Download reference photographs and retain attribution alongside local files.
import fs from 'node:fs/promises';
const dir = new URL('./assets/', import.meta.url);
await fs.mkdir(dir, { recursive: true });
const items = [
  ['citadel', 'Imperial City of Huế'],
  ['river', 'Perfume River'],
  ['coast', 'Lang Co'],
  ['pagoda', 'Thiên Mụ Temple'],
];
const credits = [];
for (const [name, title] of items) {
  const params = new URLSearchParams({ action:'query', titles:title, prop:'pageimages', pithumbsize:'1400', redirects:'1', format:'json' });
  const data = await fetch('https://en.wikipedia.org/w/api.php?' + params).then(r => r.json());
  const entry = Object.values(data.query.pages)[0];
  const metaParams = new URLSearchParams({ action:'query', titles:'File:' + entry.pageimage, prop:'imageinfo', iiprop:'extmetadata|url', format:'json' });
  const meta = await fetch('https://commons.wikimedia.org/w/api.php?' + metaParams).then(r => r.json());
  const info = Object.values(meta.query.pages)[0].imageinfo[0];
  const response = await fetch(entry.thumbnail.source);
  if (!response.ok) throw new Error('Image download failed: ' + response.status);
  await fs.writeFile(new URL(name + '.jpg', dir), Buffer.from(await response.arrayBuffer()));
  credits.push({ file:name + '.jpg', title:entry.pageimage, source:info.descriptionurl, artist:info.extmetadata.Artist?.value, license:info.extmetadata.LicenseShortName?.value, licenseUrl:info.extmetadata.LicenseUrl?.value });
  console.log('Saved', name);
}
await fs.writeFile(new URL('credits.json', dir), JSON.stringify(credits, null, 2));
