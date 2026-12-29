import type { MetadataRoute } from "next";

/** Lets the site live on a phone's Home Screen, which iPhones require for alerts. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vector FX",
    short_name: "Vector FX",
    description: "Pay abroad without losing money on conversion.",
    start_url: "/",
    display: "standalone",
    background_color: "#0A0E17",
    theme_color: "#0A0E17",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
