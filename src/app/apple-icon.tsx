import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: 180, height: 180, display: "flex", alignItems: "center", justifyContent: "center", background: "#fff1dc" }}>
        <svg width="150" height="150" viewBox="-26 -4.5 64 64">
          <path fill="#e8442e" d="M0.5 28A5.5 5.5 0 0 1 11.5 28L11.5 50A5.5 5.5 0 0 1 0.5 50Z" />
          <path fill="#f2a900" d="M4.802 -0.389L10.671 0.859A3.5 3.5 0 0 1 13.367 5.01L12.119 10.879A3.5 3.5 0 0 1 7.968 13.575L2.099 12.327A3.5 3.5 0 0 1 -0.597 8.176L0.651 2.307A3.5 3.5 0 0 1 4.802 -0.389Z" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
