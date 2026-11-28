import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Layover",
    short_name: "Layover",
    description: "A private address book of the world.",
    start_url: "/book",
    display: "standalone",
    background_color: "#1a1114",
    theme_color: "#1a1114",
    icons: [{ src: "/icon", sizes: "512x512", type: "image/png" }],
  };
}
