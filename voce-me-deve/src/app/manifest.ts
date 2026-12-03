import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Você Me Deve",
    short_name: "Me Deve",
    description: "Anote o que um deve ao outro: dinheiro, favores, abraços e jantares.",
    start_url: "/",
    display: "standalone",
    background_color: "#fff7ef",
    theme_color: "#f25c54",
    lang: "pt-BR",
    icons: [
      { src: "/pwa-icon/192", sizes: "192x192", type: "image/png" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
