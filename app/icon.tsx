import { ImageResponse } from "next/og";
import { loadBodoni } from "@/lib/brand-font";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default async function Icon() {
  const fonts = await loadBodoni(600);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1a1114",
          color: "#e3c878",
          fontSize: 340,
          fontFamily: fonts.length ? "Bodoni Moda" : "serif",
          fontWeight: 600,
        }}
      >
        L
      </div>
    ),
    { ...size, fonts }
  );
}
