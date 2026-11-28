import { ImageResponse } from "next/og";
import { loadBodoni } from "@/lib/brand-font";

export const alt = "The Layover — a private address book of the world";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const fonts = await loadBodoni(600);
  const serif = fonts.length ? "Bodoni Moda" : "serif";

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
          padding: 40,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: "3px solid #c9a24b",
            color: "#faf0ee",
            fontFamily: serif,
          }}
        >
          <div style={{ fontSize: 92, letterSpacing: 8, textTransform: "uppercase", fontWeight: 600 }}>
            The Layover
          </div>
          <div style={{ width: 120, height: 3, background: "#c9a24b", margin: "34px 0" }} />
          <div style={{ fontSize: 40, fontStyle: "italic", color: "#e3c878" }}>
            A private address book of the world.
          </div>
          <div style={{ marginTop: 40, fontSize: 22, letterSpacing: 8, textTransform: "uppercase", color: "#e9d6d6", fontFamily: "sans-serif" }}>
            Invitation only
          </div>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
