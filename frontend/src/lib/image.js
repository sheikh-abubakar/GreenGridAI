const SIZE = 512 // the model's input size

const toBlob = (canvas, type, quality) =>
  new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not encode the image.'))), type, quality),
  )

/** Centre-crop to a square and resize to 512x512 JPEG, so only a few dozen KB are uploaded. */
export async function toModelInput(file) {
  let bitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch (error) {
    throw new Error('That file could not be read as an image.', { cause: error })
  }
  const side = Math.min(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const context = canvas.getContext('2d')
  context.imageSmoothingQuality = 'high'
  context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, SIZE, SIZE)
  bitmap.close()
  const blob = await toBlob(canvas, 'image/jpeg', 0.92)
  return new File([blob], 'tile.jpg', { type: 'image/jpeg' })
}

/** Save a base64 JPEG as a PNG file. */
export async function downloadAsPng(jpegBase64, filename) {
  const image = new Image()
  image.src = `data:image/jpeg;base64,${jpegBase64}`
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  canvas.getContext('2d').drawImage(image, 0, 0)
  const url = URL.createObjectURL(await toBlob(canvas, 'image/png'))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
