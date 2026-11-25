const files = import.meta.glob('../assets/photos/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
})

export const photos = Object.entries(files).map(([path, url]) => {
  const name = path.split('/').pop().replace(/\.[^.]+$/, '').toLowerCase()
  return { name, url, category: name.split('-')[0], num: parseInt(name.split('-')[1]) || 0 }
})

export const photoByName = (name) => photos.find((p) => p.name === name)?.url