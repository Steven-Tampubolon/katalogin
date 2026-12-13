import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ApiError } from "../lib/api"
import { TabCsv } from "./TabCsv"

const buatListingCsv = vi.hoisted(() => vi.fn())
const unduhTeks = vi.hoisted(() => vi.fn())

vi.mock("../lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../lib/api")>()),
  buatListingCsv,
}))
vi.mock("../lib/berkas", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../lib/berkas")>()),
  unduhTeks,
}))

const pengguna = userEvent.setup({ applyAccept: false })
const TOMBOL = "Buat listing dari CSV"

function csv(isi: BlobPart = "nama\nKaos\nCelana") {
  return new File([isi], "produk.csv", { type: "text/csv" })
}

async function unggah(berkas: File) {
  await pengguna.upload(screen.getByLabelText(/Berkas CSV/), berkas)
}

beforeEach(() => {
  buatListingCsv.mockReset()
  unduhTeks.mockReset()
})
afterEach(cleanup)

describe("Tab CSV", () => {
  it("tanpa berkas menampilkan pesan dan tidak memanggil API", async () => {
    render(<TabCsv onKreditBerubah={() => {}} />)
    await pengguna.click(screen.getByRole("button", { name: TOMBOL }))
    expect(screen.getByText("Pilih berkas CSV terlebih dahulu.")).toBeTruthy()
    expect(buatListingCsv).not.toHaveBeenCalled()
  })

  it("berkas bukan UTF-8 menampilkan pesan galat", async () => {
    render(<TabCsv onKreditBerubah={() => {}} />)
    await unggah(csv(new Uint8Array([0xff, 0xfe, 0x41])))
    await pengguna.click(screen.getByRole("button", { name: TOMBOL }))
    expect(await screen.findByText("Berkas CSV harus berkode UTF-8.")).toBeTruthy()
    expect(buatListingCsv).not.toHaveBeenCalled()
  })

  it("CSV valid menampilkan satu kartu per hasil dan mengunduh CSV dari server", async () => {
    const hasil = (nama?: string) => ({
      nama_produk: nama,
      judul: [`${nama ?? "Tanpa nama"} J1`, "J2", "J3"],
      deskripsi: "D",
      tags: ["t"],
    })
    buatListingCsv.mockResolvedValue({
      ids: [1, 2],
      hasil: [hasil("Kaos"), hasil(undefined)],
      csv: "a,b\n1,2",
      sisa_kredit: 3,
    })
    const onKreditBerubah = vi.fn()
    render(<TabCsv onKreditBerubah={onKreditBerubah} />)
    await unggah(csv())
    await pengguna.click(screen.getByRole("button", { name: TOMBOL }))
    expect(await screen.findByText("Kaos")).toBeTruthy()
    expect(screen.getByText("Produk 2")).toBeTruthy()
    expect(buatListingCsv).toHaveBeenCalledWith({ platform: "shopee", tone: "kasual", csv: "nama\nKaos\nCelana" })
    expect(onKreditBerubah).toHaveBeenCalledWith(3)
    await pengguna.click(screen.getByRole("button", { name: "Unduh CSV hasil" }))
    expect(unduhTeks).toHaveBeenCalledWith("katalogin-hasil.csv", "a,b\n1,2", "text/csv")
  })

  it("galat 400 dari server tampil apa adanya", async () => {
    buatListingCsv.mockRejectedValue(new ApiError(400, "Maksimum 20 baris"))
    render(<TabCsv onKreditBerubah={() => {}} />)
    await unggah(csv())
    await pengguna.click(screen.getByRole("button", { name: TOMBOL }))
    expect(await screen.findByText("Maksimum 20 baris")).toBeTruthy()
  })
})
