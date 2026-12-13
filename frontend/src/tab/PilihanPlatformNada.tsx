import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../components/ui/select"
import { Button } from "../components/ui/button"
import { useState } from "react"
import { Label } from "../components/ui/label"

type Platform = "shopee" | "tokopedia" | "tiktok"
type Nada = "kasual" | "profesional" | "singkat"

const DAFTAR_PLATFORM: { nilai: Platform; label: string }[] = [
  { nilai: "shopee", label: "Shopee" },
  { nilai: "tokopedia", label: "Tokopedia" },
  { nilai: "tiktok", label: "TikTok Shop" },
]

const DAFTAR_NADA: { nilai: Nada; label: string }[] = [
  { nilai: "kasual", label: "Kasual" },
  { nilai: "profesional", label: "Profesional" },
  { nilai: "singkat", label: "Singkat" },
]

export function PilihanPlatformNada({
  platform,
  nada,
  onPlatform,
  onNada,
}: {
  platform: Platform
  nada: Nada
  onPlatform: (platform: Platform) => void
  onNada: (nada: Nada) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div>
        <Label htmlFor="platform">Platform</Label>
        <Select
          value={platform}
          onValueChange={(v) => onPlatform(v as Platform)}
        >
          <SelectTrigger id="platform" className="h-11 w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DAFTAR_PLATFORM.map((p) => (
              <SelectItem key={p.nilai} value={p.nilai}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="nada">Nada</Label>
        <Select value={nada} onValueChange={(v) => onNada(v as Nada)}>
          <SelectTrigger id="nada" className="h-11 w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DAFTAR_NADA.map((n) => (
              <SelectItem key={n.nilai} value={n.nilai}>
                {n.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}

export { Platform, Nada }