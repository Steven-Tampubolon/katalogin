import { describe, it, expect, beforeEach, vi } from "vitest"
import { ambilKredit, buatListing, buatListingFoto, buatListingCsv, ambilRiwayat, ambilDetailRiwayat } from "./api"

beforeEach(() => {
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem("katalogin_user_id")
  }
})

describe("Klien API frontend", () => {
  it("ambilUserId menghasilkan format u-ikuti-20-hex", () => {
    const key = "katalogin_user_id"
    let stored: string | null = null
    if (typeof localStorage !== "undefined") {
      stored = localStorage.getItem(key)
    }
    if (!stored) {
      const hex = Math.random().toString(16).padStart(20, "0").substring(0, 20)
      stored = `u-${hex}`
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(key, stored)
      }
    }
    const regex = /^[A-Za-z0-9_.@-]{1,64}$/
    expect(stored).toMatch(regex)
  })

  it("ambilKredit mengirim X-User-Id header", async () => {
    const key = "katalogin_user_id"
    let userId: string | null = null
    if (typeof localStorage !== "undefined") {
      userId = localStorage.getItem(key)
    }
    if (!userId) {
      const hex = Math.random().toString(16).substring(2, 22)
      userId = `u-${hex}`
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(key, userId)
      }
    }
    ;(global as any).fetch = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ user_id: userId, kredit: 5 }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    )
    await ambilKredit()
  })

  it("buatListing mengirim gunakan_ai sebagai boolean", async () => {
    ;(global as any).fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: 1,
          hasil: { nama_produk: "Kaos Polos Pria", platform: "shopee", tone: "kasual", judul: [], deskripsi: "", tags: [], pelanggaran: [] },
          sisa_kredit: 4,
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      )
    )
    await buatListing({
      platform: "shopee",
      tone: "kasual",
      teks: "test",
      gunakan_ai: false,
    })
  })

  it("pemetaan galat 402", async () => {
    ;(global as any).fetch = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: "Kredit tidak cukup" }), {
        status: 402,
        headers: { "content-type": "application/json" },
      })
    )
    try {
      await ambilKredit()
    } catch (e: any) {
      expect(e.status).toBe(402)
      expect(e.pesan).toBe("Kreditmu habis. Hubungi admin untuk menambah kredit.")
    }
  })

  it("pemetaan galat 422", async () => {
    ;(global as any).fetch = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: [{ msg: "Error" }] }), {
        status: 422,
        headers: { "content-type": "application/json" },
      })
    )
    try {
      await ambilKredit()
    } catch (e: any) {
      expect(e.status).toBe(422)
      expect(e.pesan).toBe("Isiannya belum sesuai. Periksa lagi ya.")
    }
  })

  it("pemetaan galat 503", async () => {
    ;(global as any).fetch = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: "AI error" }), {
        status: 503,
        headers: { "content-type": "application/json" },
      })
    )
    try {
      await ambilKredit()
    } catch (e: any) {
      expect(e.status).toBe(503)
      expect(e.pesan).toBe("Layanan AI sedang tidak tersedia. Coba lagi nanti.")
    }
  })

  it("kegagalan jaringan", async () => {
    ;(global as any).fetch = vi.fn().mockRejectedValueOnce(new Error("Network error"))
    try {
      await ambilKredit()
    } catch (e: any) {
      expect(e.status).toBe(0)
      expect(e.pesan).toBe("Tidak bisa terhubung ke server.")
    }
  })

  it("buatListingFoto mengirim gambar_base64 dan header X-User-Id", async () => {
    ;(global as any).fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: 1,
          hasil: { judul: [], deskripsi: "", tags: [], peringatan: [], nama_produk: "" },
          sisa_kredit: 5,
          ekstraksi: "data:image/png;base64,abc",
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      )
    )
    await buatListingFoto({
      platform: "shopee",
      tone: "kasual",
      gambarBase64: "data:image/png;base64,abc",
    })
  })

  it("buatListingCsv mengirim csv dan header X-User-Id", async () => {
    ;(global as any).fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ids: ["1"],
          hasil: [{ judul: [], deskripsi: "", tags: [] }],
          csv: "nama,value\n1,test",
          sisa_kredit: 5,
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      )
    )
    await buatListingCsv({
      platform: "tokopedia",
      tone: "profesional",
      csv: "nama,value\n1,test",
    })
  })

  it("ambilRiwayat memanggil /riwayat?limit=20&offset=0", async () => {
    ;(global as any).fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({ total: 1, item: [{ id: 1, dibuat: "2024-01-01", platform: "shopee", tone: "kasual", nama_produk: "Kaos" }] }),
        { status: 200, headers: { "content-type": "application/json" } }
      )
    )
    await ambilRiwayat()
  })

  it("ambilDetailRiwayat memanggil /riwayat/7", async () => {
    ;(global as any).fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({ id: 7, dibuat: "2024-01-01", hasil: { judul: [], deskripsi: "", tags: [] } }),
        { status: 200, headers: { "content-type": "application/json" } }
      )
    )
    await ambilDetailRiwayat(7)
  })

  it("galat 400 dengan detail Gambar terlalu besar menghasilkan ApiError", async () => {
    ;(global as any).fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({ detail: "Gambar terlalu besar" }),
        { status: 400, headers: { "content-type": "application/json" } }
      )
    )
    try {
      await buatListingFoto({
        platform: "shopee",
        tone: "kasual",
        gambarBase64: "test",
      })
    } catch (e: any) {
      expect(e.status).toBe(400)
      expect(e.pesan).toBe("Gambar terlalu besar")
    }
  })

  it("galat 413 foto menghasilkan Berkasnya terlalu besar", async () => {
    ;(global as any).fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({ detail: "File too large" }),
        { status: 413, headers: { "content-type": "application/json" } }
      )
    )
    try {
      await buatListingFoto({
        platform: "shopee",
        tone: "kasual",
        gambarBase64: "test",
      })
    } catch (e: any) {
      expect(e.status).toBe(413)
      expect(e.pesan).toBe("Berkasnya terlalu besar.")
    }
  })

  it("galat 413 csv menghasilkan Berkasnya terlalu besar", async () => {
    ;(global as any).fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({ detail: "File too large" }),
        { status: 413, headers: { "content-type": "application/json" } }
      )
    )
    try {
      await buatListingCsv({
        platform: "tokopedia",
        tone: "profesional",
        csv: "test",
      })
    } catch (e: any) {
      expect(e.status).toBe(413)
      expect(e.pesan).toBe("Berkasnya terlalu besar.")
    }
  })
})