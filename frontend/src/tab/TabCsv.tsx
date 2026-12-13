import { useState } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError, buatListingCsv, type HasilListing } from "@/lib/api"
import { bacaSebagaiTeksUtf8, unduhTeks } from "@/lib/berkas"
import { HasilListingTampil } from "./HasilListing"
import { PilihanPlatformNada, type Nada, type Platform } from "./PilihanPlatformNada"
import { PilihBerkas } from "./PilihBerkas"

const PESAN_UMUM = "Belum berhasil. Coba lagi sebentar lagi."

type Status = "kosong" | "memuat" | "galat" | "sukses"

export function TabCsv({ onKreditBerubah }: { onKreditBerubah: (kredit: number) => void }) {
  const [berkas, setBerkas] = useState<File | null>(null)
  const [platform, setPlatform] = useState<Platform>("shopee")
  const [nada, setNada] = useState<Nada>("kasual")
  const [status, setStatus] = useState<Status>("kosong")
  const [pesan, setPesan] = useState("")
  const [daftarHasil, setDaftarHasil] = useState<HasilListing[]>([])
  const [csvHasil, setCsvHasil] = useState("")

  function galat(teks: string) {
    setPesan(teks)
    setStatus("galat")
  }

  async function buat() {
    setDaftarHasil([])
    if (berkas === null) {
      galat("Pilih berkas CSV terlebih dahulu.")
      return
    }
    setStatus("memuat")
    let csv: string
    try {
      csv = await bacaSebagaiTeksUtf8(berkas)
    } catch (e) {
      galat(e instanceof Error ? e.message : PESAN_UMUM)
      return
    }
    try {
      const data = await buatListingCsv({ platform, tone: nada, csv })
      setDaftarHasil(data.hasil)
      setCsvHasil(data.csv)
      setStatus("sukses")
      onKreditBerubah(data.sisa_kredit)
    } catch (e) {
      galat(e instanceof ApiError ? e.pesan : PESAN_UMUM)
    }
  }

  const memuat = status === "memuat"

  return (
    <div className="mx-auto w-full max-w-[640px] space-y-4">
      <PilihanPlatformNada
        platform={platform}
        nada={nada}
        onPlatform={setPlatform}
        onNada={setNada}
      />
      <PilihBerkas
        id="berkas-csv"
        label="Berkas CSV (maksimum 20 baris)"
        terima=".csv,text/csv"
        berkas={berkas}
        onPilih={setBerkas}
      />
      <Button type="button" className="h-11 w-full" disabled={memuat} onClick={buat}>
        {memuat ? "Menyusun…" : "Buat listing dari CSV"}
      </Button>

      {status === "memuat" && (
        <div className="space-y-3" data-testid="skeleton-csv">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      )}

      {status === "galat" && (
        <Alert variant="destructive">
          <AlertDescription>{pesan}</AlertDescription>
        </Alert>
      )}

      {status === "sukses" && (
        <div className="space-y-4">
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full"
            onClick={() => unduhTeks("katalogin-hasil.csv", csvHasil, "text/csv")}
          >
            Unduh CSV hasil
          </Button>
          {daftarHasil.map((hasil, i) => (
            <Card key={i} className="rounded-xl">
              <CardHeader>
                <h2 className="text-lg font-bold">{hasil.nama_produk || `Produk ${i + 1}`}</h2>
              </CardHeader>
              <CardContent>
                <HasilListingTampil hasil={hasil} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
