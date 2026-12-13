import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { HasilListingTampil } from "./HasilListing"
import { PilihBerkas } from "./PilihBerkas"

afterEach(cleanup)

const dataContoh = {
  judul: ["J1", "J2", "J3"],
  deskripsi: "Deskripsi contoh",
  tags: ["tag1", "tag2"],
}

describe("Komponen bersama tab", () => {
  it("HasilListingTampil menampilkan judul, deskripsi, dan tag", () => {
    render(<HasilListingTampil hasil={dataContoh} />)
    for (const teks of ["J1", "J2", "J3", "Deskripsi contoh", "tag1", "tag2"]) {
      expect(screen.getByText(teks)).toBeTruthy()
    }
    expect(screen.getByLabelText("Salin judul 1")).toBeTruthy()
    expect(screen.getByLabelText("Salin deskripsi")).toBeTruthy()
    expect(screen.getByLabelText("Salin semua tag")).toBeTruthy()
  })

  it("HasilListingTampil menampilkan peringatan tanpa galat render", () => {
    render(<HasilListingTampil hasil={{ ...dataContoh, peringatan: ["Periksa merek."] }} />)
    expect(screen.getByText("Periksa merek.")).toBeTruthy()
  })

  it("PilihBerkas memanggil onPilih dengan berkas yang diunggah", async () => {
    const onPilih = vi.fn()
    render(
      <PilihBerkas id="b" label="Unggah" terima="image/png" berkas={null} onPilih={onPilih} />,
    )
    const berkas = new File(["x"], "a.png", { type: "image/png" })
    await userEvent.upload(screen.getByLabelText("Unggah"), berkas)
    expect(onPilih).toHaveBeenCalledWith(berkas)
  })

  it("PilihBerkas menampilkan nama berkas terpilih", () => {
    const berkas = new File(["x"], "foto.png", { type: "image/png" })
    render(
      <PilihBerkas id="b" label="Unggah" terima="image/png" berkas={berkas} onPilih={() => {}} />,
    )
    expect(screen.getByText("foto.png")).toBeTruthy()
  })
})
