import { useState } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError, buatListingFoto, type HasilListing } from "@/lib/api"
import { bacaSebagaiBase64 } from "@/lib/berkas"
import { HasilListingTampil } from "./HasilListing"
import { PilihanPlatformNada, type Nada, type Platform } from "./PilihanPlatformNada"
import { PilihBerkas } from "./PilihBerkas"

const PESAN_UMUM = "Belum berhasil. Coba lagi sebentar lagi."
const BATAS_BYTE = 5_000_000
const TIPE_BOLEH = ["image/jpeg", "image/png", "image/webp"]

type Status = "kosong" | "memuat" | "galat" | "sukses"

function teksNilai(nilai: unknown): string {
  return Array.isArray(nilai) ? nilai.join(", ") : String(nilai)
}

export function TabFoto({ onKreditBerubah }: { onKreditBerubah: (kredit: number) => void }) {
  const [berkas, setBerkas] = useState<File | null>(null)
  const [platform, setPlatform] = useState<Platform>("shopee")
  const [nada, setNada] = useState<Nada>("kasual")
  const [status, setStatus] = useState<Status>("kosong")
  const [pesan, setPesan] = useState("")
  const [hasil, setHasil] = useState<HasilListing | null>(null)
  const [produk, setProduk] = useState<Record<string, unknown>>({})

  function galat(teks: string) {
    setPesan(teks)
    setStatus("galat")
  }

  async function buat() {
    setHasil(null)
    if (berkas === null) {
      galat("Pilih foto produk terlebih dahulu.")
      return
    }
    if (!TIPE_BOLEH.includes(berkas.type)) {
      galat("Format foto harus JPEG, PNG, atau WebP.")
      return
    }
    if (berkas.size > BATAS_BYTE) {
      galat("Gambar terlalu besar (maksimum 5 MB)")
      return
    }
    setStatus("memuat")
    try {
      const gambarBase64 = await bacaSebagaiBase64(berkas)
      const data = await buatListingFoto({ platform, tone: nada, gambarBase64 })
      setHasil(data.hasil)
      setProduk(data.produk_terbaca ?? {})
      setStatus("sukses")
      onKreditBerubah(data.sisa_kredit)
    } catch (e) {
      galat(e instanceof ApiError ? e.pesan : PESAN_UMUM)
    }
  }

  const memuat = status === "memuat"
  const barisProduk = Object.entries(produk).filter(([, v]) => v != null && v !== "")

  return (
    <div className="mx-auto w-full max-w-[640px] space-y-4">
      <PilihanPlatformNada
        platform={platform}
        nada={nada}
        onPlatform={setPlatform}
        onNada={setNada}
      />
      <PilihBerkas
        id="foto-produk"
        label="Foto produk (JPEG, PNG, atau WebP, maksimum 5 MB)"
        terima="image/jpeg,image/png,image/webp"
        berkas={berkas}
        onPilih={setBerkas}
      />
      <Button type="button" className="h-11 w-full" disabled={memuat} onClick={buat}>
        {memuat ? "Membaca…" : "Baca foto dan buat listing"}
      </Button>

      {status === "memuat" && (
        <div className="space-y-3" data-testid="skeleton-foto">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      )}

      {status === "galat" && (
        <Alert variant="destructive">
          <AlertDescription>{pesan}</AlertDescription>
        </Alert>
      )}

      {status === "sukses" && hasil !== null && (
        <div className="space-y-4">
          {barisProduk.length > 0 && (
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">
                Produk terbaca dari foto (periksa sebelum dipakai)
              </p>
              <ul className="text-sm">
                {barisProduk.map(([kunci, nilai]) => (
                  <li key={kunci}>
                    <span className="font-semibold">{kunci}</span>: <span>{teksNilai(nilai)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <HasilListingTampil hasil={hasil} />
        </div>
      )}
    </div>
  )
}
