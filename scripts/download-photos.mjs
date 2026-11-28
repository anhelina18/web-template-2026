
import fs from 'node:fs/promises';
import sharp from 'sharp';

const photos = [
  [7, 'meat-onion-pasta', 'pasta beef onion'],
  [8, 'meat-pasta', 'pasta meat sauce'],
  [9, 'cocoa-bread', 'chocolate toast'],
  [10, 'chicken-rice-skillet', 'chicken rice'],
  [11, 'strawberry-banana-bowl', 'strawberry banana fruit salad'],
  [12, 'banana-pancakes', 'banana pancakes'],
  [13, 'blueberry-pancakes', 'blueberry pancakes'],
  [14, 'avocado-egg-toast', 'avocado egg toast'],
  [15, 'tomato-toast', 'tomato bruschetta'],
  [16, 'greek-yogurt-bowl', 'Greek yogurt berries'],
  [17, 'banana-yogurt-parfait', 'banana yogurt parfait'],
  [18, 'strawberry-yogurt-bowl', 'strawberry yogurt'],
  [19, 'tomato-basil-pasta', 'tomato basil pasta'],
  [20, 'creamy-mushroom-pasta', 'mushroom pasta'],
  [21, 'cheese-pasta', 'macaroni cheese'],
  [22, 'garlic-pasta', 'spaghetti aglio e olio'],
  [23, 'chicken-vegetable-bowl', 'chicken vegetables bowl'],
  [24, 'lemon-chicken-rice', 'lemon chicken rice'],
  [25, 'vegetable-rice-bowl', 'vegetable rice'],
  [26, 'greek-salad', 'Greek salad'],
  [27, 'avocado-salad', 'avocado salad'],
  [28, 'cucumber-tomato-salad', 'cucumber tomato salad'],
  [29, 'roasted-carrot-salad', 'roasted carrot salad'],
  [30, 'berry-dessert-bowl', 'mixed berries dessert'],
];

const results = [];
const used = new Set();

await fs.mkdir('images-src', { recursive: true });

for (const [id, name, query] of photos) {
  try {
    const params = new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrsearch: query + ' filetype:bitmap',
      gsrnamespace: '6',
      gsrlimit: '10',
      prop: 'imageinfo',
      iiprop: 'url|extmetadata|mime',
      iiurlwidth: '1200',
      format: 'json',
    });

    const response = await fetch(
      'https://commons.wikimedia.org/w/api.php?' + params
    );

    if (!response.ok) {
      throw new Error('Search HTTP ' + response.status);
    }

    const data = await response.json();

    const candidates = Object.values(data.query?.pages || {})
      .sort((a, b) => a.index - b.index);

    const page = candidates.find(p => {
      const info = p.imageinfo?.[0];
      const license = info?.extmetadata?.LicenseShortName?.value || '';

      return info?.thumburl &&
        !used.has(p.pageid) &&
        /^(CC BY|CC0|Public domain)/i.test(license);
    });

    if (!page) throw new Error('No suitable image found');

    const info = page.imageinfo[0];
    const photo = await fetch(info.thumburl);

    if (!photo.ok) {
      throw new Error('Image HTTP ' + photo.status);
    }

    await sharp(Buffer.from(await photo.arrayBuffer()))
      .rotate()
      .jpeg({ quality: 90 })
      .toFile(`images-src/${name}.jpg`);

    used.add(page.pageid);

    results.push({
      id,
      name,
      title: page.title,
      source: info.descriptionurl,
      license: info.extmetadata?.LicenseShortName?.value,
      licenseUrl: info.extmetadata?.LicenseUrl?.value,
      author: info.extmetadata?.Artist?.value,
    });

    console.log('OK:', name);
  } catch (error) {
    console.log('SKIPPED:', name, error.message);
  }

  await new Promise(resolve => setTimeout(resolve, 1500));
}

await fs.writeFile(
  'photo-sources.json',
  JSON.stringify(results, null, 2)
);

console.log('Downloaded:', results.length, '/', photos.length);
