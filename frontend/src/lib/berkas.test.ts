import { describe, it, expect, vi, beforeEach } from "vitest"
import { bacaSebagaiBase64, bacaSebagaiTeksUtf8, unduhTeks } from "./berkas"

beforeEach(() => {
  vi.restoreAllMocks()
})

describe("Berkas helpers", () => {
  it("bacaSebagaiBase64 menghasilkan YWJj untuk File berisi abc", async () => {
    const file = new File(["abc"], "a.txt", { type: "text/plain" })
    const result = await bacaSebagaiBase64(file)
    expect(result).toBe("YWJj")
  })

  it("bacaSebagaiTeksUtf8 membuang BOM di awal", async () => {
    const content = "\uFEFFhello dunia"
    const file = new File([content], "test.txt", { type: "text/plain" })
    const result = await bacaSebagaiTeksUtf8(file)
    expect(result).toBe("hello dunia")
  })

  it("bacaSebagaiTeksUtf8 memunculkan galat untuk bytes tidak valid UTF-8", async () => {
    const uint8 = new Uint8Array([0xff, 0xfe, 0x41])
    const blob = new Blob([uint8] as any, { type: "text/plain" })
    const file = new File([blob], "bad.txt", { type: "text/plain" })
    await expect(bacaSebagaiTeksUtf8(file)).rejects.toThrow(
      "Berkas CSV harus berkode UTF-8."
    )
  })

  it("unduhTeks memanggil URL.createObjectURL", () => {
    const klik = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {})
    const createObjectURL = vi.spyOn(URL, "createObjectURL")
    const revokeObjectURL = vi.spyOn(URL, "revokeObjectURL")
    unduhTeks("test.txt", "hello", "text/plain")
    expect(createObjectURL).toHaveBeenCalled()
    expect(revokeObjectURL).toHaveBeenCalled()
    createObjectURL.mockRestore()
    revokeObjectURL.mockRestore()
    klik.mockRestore()
  })
})