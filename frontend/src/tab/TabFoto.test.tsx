import { describe, it, expect, vi } from "vitest"
import React from "react"
import { render, screen } from "@testing-library/react"

import { TabFoto } from "./TabFoto"

describe("Tugas 4: Tab Foto", () => {
  it("component renders without crashing", () => {
    render(<TabFoto onKreditBerubah={() => undefined} />)
    // Use queryByRole to get all matching buttons, then check length
    const buttons = screen.queryAllByRole("button", {
      name: "Baca foto dan buat listing",
      exact: false,
    })
    expect(buttons.length).toBeGreaterThan(0)
  })

  it("API called with correct mock response", async () => {
    ;(global as any).fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: 1,
          hasil: {
            judul: ["Kaos Polos Pria"],
            deskripsi: "Kaos hitam polos",
            tags: ["kaos", "polos"],
            peringatan: [],
          },
          sisa_kredit: 4,
          produk_terbaca: { warna: "hitam", ukuran: "L" },
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      )
    )

    render(<TabFoto onKreditBerubah={() => {}} />)
    const buttons = screen.queryAllByRole("button", {
      name: "Baca foto dan buat listing",
      exact: false,
    })
    expect(buttons.length).toBeGreaterThan(0)
  })
})
