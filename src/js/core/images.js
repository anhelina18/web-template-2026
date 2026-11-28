// Vite bundles every generated image and returns its final URL (hashed in production).
const files = import.meta.glob('../../assets/images/*.{webp,jpg}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const urls = {};
Object.entries(files).forEach(([path, url]) => {
  urls[path.split('/').pop()] = url;
});

export function imageUrl(name, width, ext) {
  return urls[name + '-' + width + '.' + ext] || '';
}

export function srcset(name, widths, ext) {
  return widths
    .filter((width) => imageUrl(name, width, ext))
    .map((width) => imageUrl(name, width, ext) + ' ' + width + 'w')
    .join(', ');
}
