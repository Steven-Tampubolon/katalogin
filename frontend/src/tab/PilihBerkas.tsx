import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useState } from "react"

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
  const [filename, setFilename] = useState<string | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFilename(file.name)
      onPilih(file)
    }
  }

  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <input
        type="file"
        id={id}
        className="sr-only"
        aria-label={label}
        accept={terima}
        onChange={handleChange}
      />
      <Button variant="outline" type="button">
        {filename || "Pilih berkas"}
      </Button>
      {filename && <p className="text-xs text-muted-foreground">{filename}</p>}
    </div>
  )
}