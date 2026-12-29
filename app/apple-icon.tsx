import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** The Home Screen icon: the same line as icon.svg. iPhones round the corners themselves. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0A0E17" }}>
        <svg width="180" height="180" viewBox="0 0 32 32">
          <path
            d="M27 16h-4l-3 9L12 7l-3 9H5"
            fill="none"
            stroke="#3B82F6"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    size
  );
}
