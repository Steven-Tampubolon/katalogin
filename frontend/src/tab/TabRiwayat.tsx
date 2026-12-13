import { useEffect, useState } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ApiError,
  ambilDetailRiwayat,
  ambilRiwayat,
  type HasilListing,
} from "@/lib/api"
import { HasilListingTampil } from "./HasilListing"

const PESAN_UMUM = "Belum berhasil. Coba lagi sebentar lagi."

type Item = Awaited<ReturnType<typeof ambilRiwayat>>["item"][number]

export function TabRiwayat() {
  const [memuat, setMemuat] = useState(true)
  const [pesan, setPesan] = useState("")
  const [total, setTotal] = useState(0)
  const [item, setItem] = useState<Item[]>([])
  const [terpilih, setTerpilih] = useState<number | null>(null)
  const [detail, setDetail] = useState<HasilListing | null>(null)

  useEffect(() => {
    let batal = false
    ambilRiwayat(20, 0)
      .then((data) => {
        if (batal) return
        setItem(data.item)
        setTotal(data.total)
        setMemuat(false)
      })
      .catch((e) => {
        if (batal) return
        setPesan(e instanceof ApiError ? e.pesan : PESAN_UMUM)
        setMemuat(false)
      })
    return () => {
      batal = true
    }
  }, [])

  async function pilih(id: number) {
    setTerpilih(id)
    setDetail(null)
    setPesan("")
    try {
      const data = await ambilDetailRiwayat(id)
      setDetail(data.hasil)
    } catch (e) {
      setPesan(e instanceof ApiError ? e.pesan : PESAN_UMUM)
    }
  }

  return (
    <div className="mx-auto w-full max-w-[640px] space-y-4">
      {memuat && (
        <div className="space-y-3" data-testid="skeleton-riwayat">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      )}

      {pesan !== "" && (
        <Alert variant="destructive">
          <AlertDescription>{pesan}</AlertDescription>
        </Alert>
      )}

      {!memuat && item.length === 0 && pesan === "" && (
        <p className="text-muted-foreground">Belum ada riwayat.</p>
      )}

      {!memuat && item.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            {item.length} terbaru dari {total} riwayat
          </p>
          {item.map((baris) => (
            <Button
              key={baris.id}
              type="button"
              variant="outline"
              aria-pressed={terpilih === baris.id}
              className="h-auto w-full justify-between gap-3 py-3 text-left"
              onClick={() => pilih(baris.id)}
            >
              <span className="font-semibold">{baris.nama_produk}</span>
              <span className="text-xs text-muted-foreground">
                {baris.platform} · {baris.tone} · {baris.dibuat}
              </span>
            </Button>
          ))}
        </div>
      )}

      {detail !== null && <HasilListingTampil hasil={detail} />}
    </div>
  )
}
