// @vitest-environment node
import { mkdtempSync, readdirSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { build } from "vite"
import { describe, expect, it } from "vitest"

describe("tema", () => {
  it("CSS hasil build memuat utilitas dan variabel token yang dipakai komponen", async () => {
    const keluar = mkdtempSync(join(tmpdir(), "tema-"))
    await build({ logLevel: "silent", build: { outDir: keluar, emptyOutDir: true } })
    const aset = join(keluar, "assets")
    const css = readdirSync(aset)
      .filter((f) => f.endsWith(".css"))
      .map((f) => readFileSync(join(aset, f), "utf8"))
      .join("\n")
    for (const kelas of [
      "text-primary-foreground", "bg-primary", "bg-secondary", "text-secondary-foreground",
      "bg-popover", "text-popover-foreground", "bg-accent", "text-accent-foreground",
    ]) {
      expect(css, kelas).toContain(kelas)
    }
    for (const nama of ["--primary-hover:", "--success:", "--primary-foreground:", "--accent:"]) {
      expect(css, nama).toContain(nama)
    }
  }, 60000)
})