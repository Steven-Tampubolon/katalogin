import { Alert, AlertDescription } from "../components/ui/alert"
import { Skeleton } from "../components/ui/skeleton"
import { useState } from "react"
import { PilihanPlatformNada } from "./PilihanPlatformNada"
import { PilihBerkas } from "./PilihBerkas"
import { HasilListingTampil } from "./HasilListing"
import { bacaSebagaiBase64 } from "../lib/berkas"
import { buatListingFoto } from "../lib/api"

export function TabFoto({ onKreditBerubah }: { onKreditBerubah: (k: number) => void }) {
  const [berkas, setBerkas] = useState<File | null>(null)
  const [pilihanPlatform, setPlatform] = useState<"shopee" | "tokopedia" | "tiktok">("shopee")
  const [nada, setNada] = useState<"kasual" | "profesional" | "singkat">("kasual")
  const [status, setStatus] = useState<"kosong" | "memuat" | "galat" | "sukses">("kosong")
  const [pesan, setPesan] = useState("")
  const [listing, setListing] = useState<any>(null)
  const [sisaKredit, setSisaKredit] = useState<number>(0)

  const handlePilihBerkas = (file: File) => {
    setBerkas(file)
    setPesan("")
  }

  const handleBacaFoto = async () => {
    if (!berkas) {
      setPesan("Pilih foto produk terlebih dahulu.")
      setStatus("galat")
      return
    }

    if (berkas.size > 5_000_000) {
      setPesan("Gambar terlalu besar (maksimum 5 MB)")
      setStatus("galat")
      return
    }

    const acceptedTypes = ["image/jpeg", "image/png", "image/webp"]
    if (!acceptedTypes.includes(berkas.type) && berkas.type !== "") {
      setPesan("Format foto harus JPEG, PNG, atau WebP.")
      setStatus("galat")
      return
    }

    setStatus("memuat")
    try {
      const base64 = await bacaSebagaiBase64(berkas)
      const result = await buatListingFoto({ platform: pilihanPlatform, tone: nada, gambarBase64: base64 })
      setListing(result.hasil)
      setSisaKredit(result.sisa_kredit)
      setStatus("sukses")
      onKreditBerubah(result.sisa_kredit)
    } catch (galat: any) {
      if (galat instanceof ApiError) {
        if (galat.status === 413) {
          setPesan("Gambar terlalu besar (maksimum 5 MB)")
        } else {
          setPesan(galat.pesan)
        }
      } else {
        setPesan("Belum berhasil. Coba lagi sebentar lagi.")
      }
      setStatus("galat")
    }
  }

  const memuat = status === "memuat"

  let produkTerbaca: React.ReactNode = null
  if (listing?.produk_terbaca && status === "sukses") {
    const entries = Object.entries(listing.produk_terbaca).filter(
      ([, v]) => v != null && v !== "",
    )
    if (entries.length > 0) {
      produkTerbaca = (
        <p className="text-sm text-foreground/80 mt-2">
          Produk terbaca dari foto (periksa sebelum dipakai)
        </p>
      )
      entries.map(([k, v], i) => {
        return (
          <div key={i} className="flex items-baseline gap-1 text-xs">
            <span>{k}: </span>
            <span>{String(v)}</span>
          </div>
        )
      })
    }
  }

  return (
    <div>
      <PilihanPlatformNada
        platform={pilihanPlatform}
        nada={nada}
        onPlatform={setPlatform}
        onNada={setNada}
      />

      <PilihBerkas
        id="foto-produk"
        label="Foto produk (JPEG, PNG, atau WebP, maksimum 5 MB)"
        terima="image/jpeg,image/png,image/webp"
        berkas={berkas}
        onPilih={handlePilihBerkas}
      />

      <button
        disabled={memuat || !berkas}
        onClick={handleBacaFoto}
        className="mt-3 h-11 w-full"
      >
        {memuat ? "Membaca…" : "Baca foto dan buat listing"}
      </button>

      {status === "galat" && (
        <Alert variant="destructive">
          <AlertDescription>{pesan}</AlertDescription>
        </Alert>
      )}

      {status === "sukses" && listing && (
        <div>
          {produkTerbaca}
          <HasilListingTampil hasil={listing} />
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