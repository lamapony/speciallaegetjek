import { ImageResponse } from "next/og";
import { Mark } from "@/components/Mark";

export const dynamic = "force-static";

// Served as /og.png (a static file in out/). The approved mark leads, the bars echo the ranked list; no figures, so it
// never goes out of date.
export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#f2f5f4", color: "#16211e" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Mark height={40} />
          <div style={{ fontSize: 40, fontWeight: 700, color: "#16211e" }}>Speciallægetjek</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {[38, 58, 74, 100].map((w, i) => (
            <div key={w} style={{ height: 30, width: `${w * 7}px`, borderRadius: 4, background: i === 1 ? "#1e5b4f" : "#cfe2dc" }} />
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.05 }}>Hvor længe venter man på behandling?</div>
          <div style={{ fontSize: 34, color: "#4e5c58", marginTop: 20 }}>Officielle tal fra Sundhedsdatastyrelsen, efter region.</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
