const GALAT_BACA = "Gagal membaca berkas."
const GALAT_UTF8 = "Berkas CSV harus berkode UTF-8."

export function bacaSebagaiBase64(berkas: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const hasil = String(reader.result ?? "")
      const koma = hasil.indexOf(",")
      resolve(koma === -1 ? hasil : hasil.substring(koma + 1))
    }
    reader.onerror = () => reject(new Error(GALAT_BACA))
    reader.readAsDataURL(berkas)
  })
}

export function bacaSebagaiTeksUtf8(berkas: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const decoder = new TextDecoder("utf-8", { fatal: true })
        const teks = decoder.decode(reader.result as ArrayBuffer)
        resolve(teks.replace(/^\uFEFF/, ""))
      } catch {
        reject(new Error(GALAT_UTF8))
      }
    }
    reader.onerror = () => reject(new Error(GALAT_BACA))
    reader.readAsArrayBuffer(berkas)
  })
}

export function unduhTeks(nama: string, isi: string, mime: string): void {
  const blob = new Blob([isi], { type: mime })
  const url = URL.createObjectURL(blob)
  const tautan = document.createElement("a")
  tautan.href = url
  tautan.download = nama
  document.body.appendChild(tautan)
  tautan.click()
  document.body.removeChild(tautan)
  URL.revokeObjectURL(url)
}
