import { Alert, AlertDescription } from "../components/ui/alert"
import { Skeleton } from "../components/ui/skeleton"
import { useState } from "react"
import { PilihanPlatformNada } from "./PilihanPlatformNada"
import { PilihBerkas } from "./PilihBerkas"
import { HasilListingTampil } from "./HasilListing"
import { bacaSebagaiTeksUtf8 } from "../lib/berkas"
import { buatListingCsv } from "../lib/api"
import { unduhTeks } from "../lib/berkas"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

type HasilCsv = {
  judul: string[]
  deskripsi: string
  tags: string[]
  nama_produk?: string
}

export function TabCsv({ onKreditBerubah }: { onKreditBerubah: (k: number) => void }) {
  const [berkas, setBerkas] = useState<File | null>(null)
  const [pilihanPlatform, setPlatform] = useState<"shopee" | "tokopedia" | "tiktok">("shopee")
  const [nada, setNada] = useState<"kasual" | "profesional" | "singkat">("kasual")
  const [status, setStatus] = useState<"kosong" | "memuat" | "galat" | "sukses">("kosong")
  const [pesan, setPesan] = useState("")
  const [hasil, setHasil] = useState<HasilCsv[]>([])
  const [sisaKredit, setSisaKredit] = useState<number>(0)

  const handlePilihBerkas = (file: File) => {
    setBerkas(file)
    setPesan("")
  }

  const handleBacaCsv = async () => {
    if (!berkas) {
      setPesan("Pilih berkas CSV terlebih dahulu.")
      setStatus("galat")
      return
    }

    setStatus("memuat")
    try {
      const teks = await bacaSebagaiTeksUtf8(berkas)
      const result = await buatListingCsv({ platform: pilihanPlatform, tone: nada, csv: teks })
      const processed = result.hasil.map((h: any) => ({
        judul: h.judul,
        deskripsi: h.deskripsi,
        tags: h.tags,
        nama_produk: h.nama_produk || "Produk " + (setHasil.current?.length + 1 || 1),
      }))
      setHasil(processed)
      setSisaKredit(result.sisa_kredit)
      setStatus("sukses")
      onKreditBerubah(result.sisa_kredit)
    } catch (galat: any) {
      if (galat instanceof ApiError) {
        if (galat.status === 400) {
          setPesan(galat.pesan)
        } else {
          setPesan(galat.pesan)
        }
      } else if (galat.message) {
        setPesan(galat.message)
      } else {
        setPesan("Belum berhasil. Coba lagi sebentar lagi.")
      }
      setStatus("galat")
    }
  }

  const memuat = status === "memuat"

  return (
    <div>
      <PilihanPlatformNada
        platform={pilihanPlatform}
        nada={nada}
        onPlatform={setPlatform}
        onNada={setNada}
      />

      <PilihBerkas
        id="berkas-csv"
        label="Berkas CSV (maksimum 20 baris)"
        terima=".csv,text/csv"
        berkas={berkas}
        onPilih={handlePilihBerkas}
      />

      <button
        disabled={memuat || !berkas}
        onClick={handleBacaCsv}
        className="mt-3 h-11 w-full"
      >
        {memuat ? "Memproses…" : "Buat listing dari CSV"}
      </button>

      {status === "galat" && (
        <Alert variant="destructive">
          <AlertDescription>{pesan}</AlertDescription>
        </Alert>
      )}

      {status === "sukses" && (
        <div>
          {hasil.map((h, i) => (
            <Card key={i} className="rounded-xl">
              <CardHeader className="p-3">
                <p className="text-sm font-medium">{h.nama_produk || "Produk " + (i + 1)}</p>
              </CardHeader>
              <CardContent>
                <HasilListingTampil hasil={h} />
              </CardContent>
            </Card>
          ))}
          <button
            onClick={() => {
              unduhTeks("katalogin-hasil.csv", CSVFromHasil(hasil), "text/csv")
            }}
            className="mt-3 h-11 w-full"
          >
            Unduh CSV hasil
          </button>
        </div>
      )}

      {status === "memuat" && (
        <div className="mt-3 text-sm text-foreground/60">
          <Skeleton className="h-4 w-2/3 rounded-blg" />
        </div>
      )}
    </div>
  )
}

function CSVFromHasil(hasil: HasilCsv[]): string {
  const rows = ["id,nama_produk,judul,deskripsi,tags"]
  hasil.forEach((h, i) => {
    const nama = h.nama_produk || "Produk " + (i + 1)
    const judul = h.judul.join(", ")
    const tags = h.tags.join(", ")
    rows.push(`${i + 1},${nama},${judul},${h.deskripsi},${tags}`)
  })
  return rows.join("\n")
}