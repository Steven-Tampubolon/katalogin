import { useRef } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

export function PilihBerkas({
  id,
  label,
  terima,
  berkas,
  onPilih,
}: {
  id: string
  label: string
  terima: string
  berkas: File | null
  onPilih: (file: File) => void
}) {
  const ref = useRef<HTMLInputElement>(null)

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <input
        ref={ref}
        type="file"
        id={id}
        className="sr-only"
        accept={terima}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) {
            onPilih(file)
          }
        }}
      />
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          className="h-11"
          onClick={() => ref.current?.click()}
        >
          Pilih berkas
        </Button>
        <span className="text-sm text-muted-foreground">
          {berkas ? berkas.name : "Belum ada berkas dipilih"}
        </span>
      </div>
    </div>
  )
}
