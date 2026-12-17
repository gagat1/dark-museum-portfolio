/**
 * Preloads every cover image once (gives real loading progress and the natural aspect ratio
 * needed to size frames). GPU upload happens lazily per frame (see textures.ts).
 */
export interface ImageInfo {
  src: string
  width: number
  height: number
  aspect: number
  img: HTMLImageElement | null
}

const cache = new Map<string, ImageInfo>()

export function getImageInfo(src: string): ImageInfo | undefined {
  return cache.get(src)
}

function loadOne(src: string): Promise<ImageInfo> {
  const hit = cache.get(src)
  if (hit) return Promise.resolve(hit)
  return new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      const info: ImageInfo = {
        src,
        width: img.naturalWidth || 1600,
        height: img.naturalHeight || 1000,
        aspect: (img.naturalWidth || 16) / (img.naturalHeight || 10),
        img,
      }
      cache.set(src, info)
      resolve(info)
    }
    img.onerror = () => {
      // Missing image: still render a 16:10 frame so the layout never breaks.
      console.warn(`[museum] could not load image ${src}`)
      const info: ImageInfo = { src, width: 1600, height: 1000, aspect: 1.6, img: null }
      cache.set(src, info)
      resolve(info)
    }
    img.src = src
  })
}

export async function preloadImages(srcs: string[], onProgress: (p: number) => void) {
  let done = 0
  const unique = [...new Set(srcs)]
  onProgress(0)
  await Promise.all(
    unique.map((s) =>
      loadOne(s).then(() => {
        done++
        onProgress(done / unique.length)
      }),
    ),
  )
}
