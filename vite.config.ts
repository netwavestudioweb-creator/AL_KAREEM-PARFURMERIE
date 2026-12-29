import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";

export default defineConfig({
  server: {
    host: "localhost",
    port: 3001,
    strictPort: true,
  },
  plugins: [
    tailwindcss(),
    tsconfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart({
      server: { entry: "server" },
    }),
    react(),
    nitro({
      defaultPreset: "cloudflare-module",
      // Dublin : même ville que la base Supabase (eu-west-1) et plus près du Bénin. Par défaut,
      // Vercel exécute les pages aux États-Unis et chaque requête traversait l'Atlantique.
      vercel: { functions: { regions: ["dub1"] } },
    }),
  ],
  build: {
    target: "esnext",
    cssCodeSplit: true,
    // manualChunks supprimé — tanstackStart gère son propre codeSplitting
    // (les deux sont incompatibles et manualChunks était silencieusement ignoré)
  },
  resolve: {
    alias: {
      "@": "/src",
    },
  },
});
