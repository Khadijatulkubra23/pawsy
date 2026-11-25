export const resizeToDataUrl = (file, size = 256) =>
  new Promise((resolve, reject) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      return reject(new Error('Please choose a JPG, PNG or WebP image'))
    }
    if (file.size > 5 * 1024 * 1024) {
      return reject(new Error('That image is too large. Please choose one under 5 MB'))
    }

    const url = URL.createObjectURL(file)
    const img = new Image()

    img.onload = () => {
      const side = Math.min(img.width, img.height)
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = size
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, size, size)
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size)
      URL.revokeObjectURL(url)

      let quality = 0.85
      let data = canvas.toDataURL('image/jpeg', quality)
      while (data.length > 80000 && quality > 0.4) {
        quality -= 0.1
        data = canvas.toDataURL('image/jpeg', quality)
      }
      resolve(data)
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error("We couldn't read that image. Please try another one"))
    }

    img.src = url
  })