import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ApiError } from "../lib/api"
import { TabRiwayat } from "./TabRiwayat"

const ambilRiwayat = vi.hoisted(() => vi.fn())
const ambilDetailRiwayat = vi.hoisted(() => vi.fn())

vi.mock("../lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../lib/api")>()),
  ambilRiwayat,
  ambilDetailRiwayat,
}))

const baris = (id: number, nama: string) => ({
  id,
  dibuat: "2026-07-01 10:00",
  platform: "shopee",
  tone: "kasual",
  nama_produk: nama,
})

beforeEach(() => {
  ambilRiwayat.mockReset()
  ambilDetailRiwayat.mockReset()
})
afterEach(cleanup)

describe("Tab Riwayat", () => {
  it("riwayat kosong menampilkan pesan", async () => {
    ambilRiwayat.mockResolvedValue({ total: 0, item: [] })
    render(<TabRiwayat />)
    expect(await screen.findByText("Belum ada riwayat.")).toBeTruthy()
    expect(ambilRiwayat).toHaveBeenCalledWith(20, 0)
  })

  it("menampilkan jumlah dan baris, lalu detail saat baris diklik", async () => {
    ambilRiwayat.mockResolvedValue({ total: 2, item: [baris(7, "Kaos"), baris(8, "Celana")] })
    ambilDetailRiwayat.mockResolvedValue({
      id: 7,
      dibuat: "2026-07-01 10:00",
      hasil: { judul: ["Judul Kaos", "J2", "J3"], deskripsi: "D", tags: ["t"] },
    })
    render(<TabRiwayat />)
    expect(await screen.findByText("2 terbaru dari 2 riwayat")).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: /Kaos/ }))
    expect(await screen.findByText("Judul Kaos")).toBeTruthy()
    expect(ambilDetailRiwayat).toHaveBeenCalledWith(7)
    expect(screen.getByRole("button", { name: /Kaos/ }).getAttribute("aria-pressed")).toBe("true")
  })

  it("galat memuat riwayat tampil", async () => {
    ambilRiwayat.mockRejectedValue(new ApiError(0, "Tidak bisa terhubung ke server."))
    render(<TabRiwayat />)
    expect(await screen.findByText("Tidak bisa terhubung ke server.")).toBeTruthy()
  })

  it("galat memuat detail tampil", async () => {
    ambilRiwayat.mockResolvedValue({ total: 1, item: [baris(7, "Kaos")] })
    ambilDetailRiwayat.mockRejectedValue(new ApiError(404, "Riwayat tidak ditemukan"))
    render(<TabRiwayat />)
    await userEvent.click(await screen.findByRole("button", { name: /Kaos/ }))
    expect(await screen.findByText("Riwayat tidak ditemukan")).toBeTruthy()
  })
})
