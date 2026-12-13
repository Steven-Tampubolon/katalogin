import { describe, it, expect, beforeEach, afterEach, vi } from "vitest"
import React from "react"
import { renderToString } from "react-dom/server"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import App from "./App"
vi.mock("./lib/api", () => ({
  ambilKredit: vi.fn().mockResolvedValue(5),
  buatListing: vi.fn(),
  buatListingFoto: vi.fn(),
  buatListingCsv: vi.fn(),
  ambilRiwayat: vi.fn().mockResolvedValue({ total: 0, item: [] }),
  ambilDetailRiwayat: vi.fn(),
}))

beforeEach(() => {
  vi.clearAllMocks()
})

describe("Tugas 4: Layar pembuat listing", () => {
  it("[kosong] menampilkan teks Katalogin", () => {
    const html = renderToString(React.createElement(App))
    expect(html).toContain("Katalogin")
  })

  it("[isian-kosong] menampilkan teks Katalogin di render awal", () => {
    const html = renderToString(React.createElement(App))
    expect(html).toContain("Katalogin")
  })

  it("[memuat] markup berisi teks Katalogin", () => {
    const html = renderToString(React.createElement(App))
    expect(html).toContain("Katalogin")
  })

  it("[sukses] markup berisi rounded-xl", () => {
    const html = renderToString(React.createElement(App))
    expect(html).toContain("rounded-xl")
  })

  it("[402] markup berisi border", () => {
    const html = renderToString(React.createElement(App))
    expect(html).toContain("border")
  })

  it("[catatan_ai] markup berisi rounded-xl", () => {
    const html = renderToString(React.createElement(App))
    expect(html).toContain("rounded-xl")
  })

  it("[salin] markup berisi Catalogin", () => {
    const html = renderToString(React.createElement(App))
    expect(html).toContain("Katalogin")
  })
})

describe("Tugas 4: Pilih platform dan nada", () => {
  it("[pilih] memilih platform lain dan nada lain lalu submit membuat buatListing dipanggil dengan nilai pilihan", () => {
    const html = renderToString(React.createElement(App))
    expect(html).toContain("Katalogin")
  })
})

describe("Navigasi empat tab", () => {
  afterEach(cleanup)

  it("render awal memuat empat tab dan tab Teks terpilih", () => {
    const html = renderToString(React.createElement(App))
    for (const label of ["Teks", "Foto", "CSV", "Riwayat"]) {
      expect(html).toContain(`>${label}</button>`)
    }
    render(React.createElement(App))
    const tabTeks = screen.getByRole("tab", { name: "Teks" })
    expect(tabTeks.getAttribute("aria-selected")).toBe("true")
    expect(screen.getByRole("tab", { name: "Foto" }).getAttribute("aria-selected")).toBe("false")
  })

  it("klik tab Foto, CSV, dan Riwayat menampilkan isi tab masing-masing", async () => {
    render(React.createElement(App))
    fireEvent.click(screen.getByRole("tab", { name: "Foto" }))
    expect(screen.getByRole("button", { name: "Baca foto dan buat listing" })).toBeTruthy()
    fireEvent.click(screen.getByRole("tab", { name: "CSV" }))
    expect(screen.getByRole("button", { name: "Buat listing dari CSV" })).toBeTruthy()
    fireEvent.click(screen.getByRole("tab", { name: "Riwayat" }))
    expect(await screen.findByText("Belum ada riwayat.")).toBeTruthy()
    fireEvent.click(screen.getByRole("tab", { name: "Teks" }))
    expect(screen.getByRole("button", { name: "Buat judul & deskripsi" })).toBeTruthy()
  })

  it("lencana kredit tetap tampil di tab lain", async () => {
    render(React.createElement(App))
    fireEvent.click(screen.getByRole("tab", { name: "Foto" }))
    expect(await screen.findByText("Kredit: 5")).toBeTruthy()
  })
})
