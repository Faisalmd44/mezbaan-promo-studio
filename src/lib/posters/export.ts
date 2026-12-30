// Saving posters works three ways:
//  - Android APK (Capacitor): writes to Documents/Mezbaan via @capacitor/filesystem, shares via @capacitor/share.
//  - Mobile browser: Web Share API with the PNG file (lets you post straight to Instagram/WhatsApp).
//  - Desktop/other: a normal file download.
import { Capacitor } from '@capacitor/core'

export type SaveResult = { ok: true; message: string } | { ok: false; message: string }

function toBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not encode PNG'))), 'image/png'),
  )
}

/** Instagram's publishing API only accepts JPEG. Quality 0.92 keeps text crisp at ~300–600 KB. */
export function toJpegBlob(canvas: HTMLCanvasElement, quality = 0.92): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not encode JPEG'))), 'image/jpeg', quality),
  )
}

function base64(canvas: HTMLCanvasElement) {
  return canvas.toDataURL('image/png').split(',')[1]
}

export function posterFilename(templateId: string, ratio: string) {
  const d = new Date()
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(
    d.getHours(),
  ).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}${String(d.getSeconds()).padStart(2, '0')}`
  return `mezbaan-${templateId}-${ratio}-${stamp}.png`
}

export async function downloadPoster(canvas: HTMLCanvasElement, filename: string): Promise<SaveResult> {
  try {
    if (Capacitor.isNativePlatform()) {
      const { Filesystem, Directory } = await import('@capacitor/filesystem')
      await Filesystem.writeFile({
        path: `Mezbaan/${filename}`,
        data: base64(canvas),
        directory: Directory.Documents,
        recursive: true,
      })
      return { ok: true, message: 'Saved to Documents › Mezbaan' }
    }
    const url = URL.createObjectURL(await toBlob(canvas))
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 4000)
    return { ok: true, message: 'Downloaded' }
  } catch (e) {
    return { ok: false, message: `Save failed: ${e instanceof Error ? e.message : String(e)}` }
  }
}

export function canShare() {
  if (Capacitor.isNativePlatform()) return true
  try {
    const probe = new File([new Blob()], 'x.png', { type: 'image/png' })
    return !!navigator.canShare?.({ files: [probe] })
  } catch {
    return false
  }
}

export async function sharePoster(canvas: HTMLCanvasElement, filename: string): Promise<SaveResult> {
  try {
    if (Capacitor.isNativePlatform()) {
      const { Filesystem, Directory } = await import('@capacitor/filesystem')
      const { Share } = await import('@capacitor/share')
      const { uri } = await Filesystem.writeFile({ path: filename, data: base64(canvas), directory: Directory.Cache })
      await Share.share({ title: 'Mezbaan poster', files: [uri] })
      return { ok: true, message: 'Shared' }
    }
    const file = new File([await toBlob(canvas)], filename, { type: 'image/png' })
    await navigator.share({ files: [file], title: 'Mezbaan poster' })
    return { ok: true, message: 'Shared' }
  } catch (e) {
    // User closing the share sheet is not an error worth showing.
    if (e instanceof Error && /abort|cancel/i.test(e.name + e.message)) return { ok: true, message: '' }
    return { ok: false, message: `Share failed: ${e instanceof Error ? e.message : String(e)}` }
  }
}
