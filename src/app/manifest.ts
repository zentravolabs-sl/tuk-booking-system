import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ella Hill Tours with Kavith",
    short_name: "Ella Hill Tours",
    description:
      "Authentic local Tuk Tuk tours, Nine Arch Bridge excursions, waterfall adventures, and private transfers in Ella, Sri Lanka.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF8ED",
    theme_color: "#164B35",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

