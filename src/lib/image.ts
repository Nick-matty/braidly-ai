export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024

export async function fileToDataUrl(file: File, maxSize = 1400): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.')
  if (file.size > MAX_UPLOAD_BYTES) throw new Error('The photo is larger than 12 MB. Choose a smaller one.')
  const bitmap = await createImageBitmap(file)
  return drawScaled(bitmap, maxSize)
}

export function captureVideo(video: HTMLVideoElement, maxSize = 1400): string {
  const width = video.videoWidth
  const height = video.videoHeight
  if (!width || !height) throw new Error('The camera is not ready yet.')
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, maxSize / Math.max(width, height))
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Your browser could not capture the photo.')
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.9)
}

function drawScaled(bitmap: ImageBitmap, maxSize: number): string {
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Your browser could not read the photo.')
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close?.()
  return canvas.toDataURL('image/jpeg', 0.9)
}

export async function downloadImage(url: string, filename: string) {
  const res = await fetch(url, { credentials: 'include' })
  if (!res.ok) throw new Error('The image could not be downloaded.')
  const blob = await res.blob()
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500)
}
