import { ImageResponse } from "next/og";
import { Mark } from "@/components/Mark";
import { STALE_AFTER_DAYS } from "@/lib/constants";
import { OG_CARD_SIZE, type OgCard } from "@/lib/og-card";

/**
 * A result page's preview card (funnel pass 24.11.2026 h), in the generic card's frame and colours (`src/app/og.png`):
 * the mark and name, then the page's answer as the answer block prints it. Ink only, one muted line; no bars, no colour
 * for long waits (taste).
 */
export function ogCardImage(card: OgCard) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 80px", background: "#f2f5f4", color: "#16211e" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Mark height={36} />
          <div style={{ fontSize: 40, color: "#16211e" }}>Speciallægetjek</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, color: "#4e5c58" }}>{card.context}</div>
          <div style={{ fontSize: 120, lineHeight: 1.05, marginTop: 4 }}>{card.figure}</div>
          <div style={{ fontSize: 30, marginTop: 10 }}>{card.what}</div>
          {card.compare ? <div style={{ fontSize: 38, marginTop: 14 }}>{card.compare}</div> : null}
          {card.stale ? <div style={{ fontSize: 30, marginTop: 10 }}>{`Ældre tal: kvartalet sluttede for over ${STALE_AFTER_DAYS.value} dage siden`}</div> : null}
        </div>
        <div style={{ fontSize: 26, color: "#4e5c58", marginTop: 24 }}>Kilde: Sundhedsdatastyrelsen</div>
      </div>
    ),
    OG_CARD_SIZE,
  );
}
