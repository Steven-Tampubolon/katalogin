import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ApiError } from "../lib/api"
import { TabFoto } from "./TabFoto"

const buatListingFoto = vi.hoisted(() => vi.fn())

vi.mock("../lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../lib/api")>()),
  buatListingFoto,
}))

const pengguna = userEvent.setup({ applyAccept: false })
const hasilContoh = { judul: ["J1", "J2", "J3"], deskripsi: "Deskripsi foto", tags: ["tag1"] }

function foto(nama = "a.png", tipe = "image/png", isi: BlobPart = "x") {
  return new File([isi], nama, { type: tipe })
}

async function unggah(berkas: File) {
  await pengguna.upload(screen.getByLabelText(/Foto produk/), berkas)
}

beforeEach(() => {
  buatListingFoto.mockReset()
})
afterEach(cleanup)

describe("Tab Foto", () => {
  it("tanpa berkas menampilkan pesan dan tidak memanggil API", async () => {
    render(<TabFoto onKreditBerubah={() => {}} />)
    await pengguna.click(screen.getByRole("button", { name: "Baca foto dan buat listing" }))
    expect(screen.getByText("Pilih foto produk terlebih dahulu.")).toBeTruthy()
    expect(buatListingFoto).not.toHaveBeenCalled()
  })

  it("berkas lebih dari 5 MB ditolak", async () => {
    render(<TabFoto onKreditBerubah={() => {}} />)
    await unggah(foto("besar.png", "image/png", new Uint8Array(5_000_001)))
    await pengguna.click(screen.getByRole("button", { name: "Baca foto dan buat listing" }))
    expect(screen.getByText("Gambar terlalu besar (maksimum 5 MB)")).toBeTruthy()
    expect(buatListingFoto).not.toHaveBeenCalled()
  })

  it("tipe selain JPEG, PNG, WebP ditolak", async () => {
    render(<TabFoto onKreditBerubah={() => {}} />)
    await unggah(foto("a.gif", "image/gif"))
    await pengguna.click(screen.getByRole("button", { name: "Baca foto dan buat listing" }))
    expect(screen.getByText("Format foto harus JPEG, PNG, atau WebP.")).toBeTruthy()
    expect(buatListingFoto).not.toHaveBeenCalled()
  })

  it("foto valid memanggil API, menampilkan hasil dan produk terbaca, lalu mengabari kredit", async () => {
    buatListingFoto.mockResolvedValue({
      id: 1,
      hasil: hasilContoh,
      sisa_kredit: 4,
      produk_terbaca: { nama: "Kaos", warna: "Hitam", merek: "", fitur: ["Adem", "Awet"] },
    })
    const onKreditBerubah = vi.fn()
    render(<TabFoto onKreditBerubah={onKreditBerubah} />)
    await unggah(foto())
    await pengguna.click(screen.getByRole("button", { name: "Baca foto dan buat listing" }))
    expect(await screen.findByText("J1")).toBeTruthy()
    expect(buatListingFoto).toHaveBeenCalledWith({
      platform: "shopee",
      tone: "kasual",
      gambarBase64: expect.any(String),
    })
    expect(onKreditBerubah).toHaveBeenCalledWith(4)
    expect(screen.getByText("Produk terbaca dari foto (periksa sebelum dipakai)")).toBeTruthy()
    expect(screen.getByText("Kaos")).toBeTruthy()
    expect(screen.getByText("Adem, Awet")).toBeTruthy()
    expect(screen.queryByText("merek")).toBeNull()
  })

  it("galat API menampilkan pesannya", async () => {
    buatListingFoto.mockRejectedValue(new ApiError(402, "Kreditmu habis. Hubungi admin untuk menambah kredit."))
    render(<TabFoto onKreditBerubah={() => {}} />)
    await unggah(foto())
    await pengguna.click(screen.getByRole("button", { name: "Baca foto dan buat listing" }))
    expect(await screen.findByText("Kreditmu habis. Hubungi admin untuk menambah kredit.")).toBeTruthy()
  })

  it("galat tak dikenal menampilkan pesan umum", async () => {
    buatListingFoto.mockRejectedValue(new Error("aneh"))
    render(<TabFoto onKreditBerubah={() => {}} />)
    await unggah(foto())
    await pengguna.click(screen.getByRole("button", { name: "Baca foto dan buat listing" }))
    expect(await screen.findByText("Belum berhasil. Coba lagi sebentar lagi.")).toBeTruthy()
  })
})
