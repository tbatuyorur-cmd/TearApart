import type { MetadataRoute } from "next";

// Telefona "uygulama" olarak kurulabilsin diye (PWA): ana ekranda ikon, adres çubuksuz tam ekran.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TearApart",
    short_name: "TearApart",
    description: "Dersleri gün gün küçük adımlara bölen akademik asistan",
    lang: "tr",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fbfcff",
    theme_color: "#fbfcff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
