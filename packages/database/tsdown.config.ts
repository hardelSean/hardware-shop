import { defineConfig } from "tsdown"

export default defineConfig({
  entry: ["./src/index.ts"],
  dts: true,
  minify: true,
  // biome-ignore lint/style/noProcessEnv: config file
  clean: !!process.env.CI,
})
