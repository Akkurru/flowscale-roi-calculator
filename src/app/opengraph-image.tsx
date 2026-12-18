import { ImageResponse } from "next/og";

export const alt = "FlowScale — Cost & ROI Calculator";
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
          justifyContent: "center",
          padding: 96,
          background: "#09090b",
          color: "#fafafa",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: 22,
              background: "linear-gradient(135deg, #34d399, #6366f1)",
            }}
          />
          <div style={{ fontSize: 56, fontWeight: 700 }}>FlowScale</div>
        </div>
        <div style={{ marginTop: 56, fontSize: 80, fontWeight: 700, lineHeight: 1.05, display: "flex" }}>
          What is manual work costing your team?
        </div>
        <div style={{ marginTop: 32, fontSize: 34, color: "#a1a1aa", display: "flex" }}>
          Cost &amp; ROI Calculator — savings, net ROI and payback period.
        </div>
      </div>
    ),
    size,
  );
}
