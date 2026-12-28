import { ImageResponse } from "next/og";

export const alt = "Vector FX: pay abroad without losing money on conversion";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#0A0E17",
          color: "#E5E7EB",
        }}
      >
        <div style={{ display: "flex", fontSize: 36, color: "#3B82F6" }}>Vector FX</div>
        <div style={{ display: "flex", fontSize: 76, lineHeight: 1.15 }}>
          Pay abroad without losing money on conversion
        </div>
        <div style={{ display: "flex", fontSize: 34, color: "#A9B3C1" }}>
          Local currency or your own? Card, ATM or cash?
        </div>
      </div>
    ),
    size
  );
}
