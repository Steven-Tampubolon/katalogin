import { useState } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { HasilListing } from "@/lib/api"

function TombolSalin({ teks, nama }: { teks: string; nama: string }) {
  const [tersalin, setTersalin] = useState(false)

  async function salin() {
    try {
      await navigator.clipboard.writeText(teks)
    } catch {
      // Salinan gagal: tombol tetap menampilkan "Salin".
      return
    }
    setTersalin(true)
    setTimeout(() => setTersalin(false), 2000)
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-label={`Salin ${nama}`}
      onClick={salin}
    >
      {tersalin ? "Tersalin" : "Salin"}
    </Button>
  )
}

export function HasilListingTampil({ hasil }: { hasil: HasilListing }) {
  const peringatan = hasil.peringatan ?? []

  return (
    <div className="space-y-5">
      {peringatan.length > 0 && (
        <Alert>
          <AlertDescription>{peringatan.join(" ")}</AlertDescription>
        </Alert>
      )}

      <section className="space-y-3">
        <h3 className="font-semibold">Judul</h3>
        {hasil.judul.map((judul, i) => (
          <div key={i} className="flex items-start justify-between gap-3">
            <p>{judul}</p>
            <TombolSalin teks={judul} nama={`judul ${i + 1}`} />
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold">Deskripsi</h3>
          <TombolSalin teks={hasil.deskripsi} nama="deskripsi" />
        </div>
        <p className="whitespace-pre-line text-sm">{hasil.deskripsi}</p>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold">Tag</h3>
          <TombolSalin teks={hasil.tags.join(", ")} nama="semua tag" />
        </div>
        <div className="flex flex-wrap gap-2">
          {hasil.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="rounded-full">
              {tag}
            </Badge>
          ))}
        </div>
      </section>
    </div>
  )
}
