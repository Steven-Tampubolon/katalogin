import { describe, it, expect, vi } from "vitest"
import React from "react"
import { render, screen } from "@testing-library/react"
import { HasilListingTampil } from "./HasilListing"
import { PilihBerkas } from "./PilihBerkas"

const dataContoh = {
  judul: ["J1", "J2", "J3"],
  deskripsi: "Ini adalah deskripsi contoh",
  tags: ["tag1", "tag2", "tag3"],
}

describe("Tugas 3: Komponen tab", () => {
  it("HasilListingTampil menampilkan tiga judul, deskripsi, dan tag", () => {
    render(<HasilListingTampil hasil={dataContoh} />)
    expect(screen.getByText("J1")).toBeDefined()
    expect(screen.getByText("J2")).toBeDefined()
    expect(screen.getByText("J3")).toBeDefined()
    expect(screen.getByText("Ini adalah deskripsi contoh")).toBeDefined()
    expect(screen.getByText("tag1")).toBeDefined()
    expect(screen.getByText("tag2")).toBeDefined()
    expect(screen.getByText("tag3")).toBeDefined()
  })

  it("PilihBerkas component renders with label and button", () => {
    const onPilih = vi.fn()
    render(
      <PilihBerkas
        id="berkas-sampel"
        label="Unggah berkas"
        terima="image/*"
        berkas={null}
        onPilih={onPilih}
      />
    )
    expect(screen.getByRole("button", { name: /Pilih berkas/i })).toBeDefined()
    expect(onPilih).not.toHaveBeenCalled()
  })
})
