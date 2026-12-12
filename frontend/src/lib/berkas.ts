export function bacaSebagaiBase64(berkas: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.readAsDataURL(berkas)
    reader.onload = (e) => {
      const result = e.target?.result as string
      const komaIndex = result.indexOf(",")
      if (komaIndex !== -1) {
        resolve(result.substring(komaIndex + 1))
      } else {
        resolve(result)
      }
    }
  })
}

export function bacaSebagaiTeksUtf8(berkas: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsArrayBuffer(berkas)
    reader.onload = (e) => {
      const arrayBuffer = e.target?.result as ArrayBuffer
      try {
        const decoder = new TextDecoder("utf-8", { fatal: true })
        const text = decoder.decode(arrayBuffer)
        if (text.includes("\uFFFD")) {
          reject(new Error("Berkas CSV harus berkode UTF-8."))
          return
        }
        resolve(text.replace(/^\uFEFF/, ""))
      } catch {
        reject(new Error("Berkas CSV harus berkode UTF-8."))
      }
    }
    reader.onerror = (e) => {
      reject(new Error("Gagal membaca berkas"))
    }
  })
}

export function unduhTeks(nama: string, isi: string, mime: string): void {
  const blob = new Blob([isi], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = nama
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}