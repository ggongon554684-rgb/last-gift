import { ImageResponse } from "next/og";
import { LETTER_CONFIG } from "@/data/letter";

export const alt = LETTER_CONFIG.siteTitle;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#F6F1E7",
          padding: "48px",
          fontFamily: "Georgia, serif",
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
            backgroundColor: "#FCF9F3",
            border: "1.5px solid #DDD3C0",
            padding: "40px 64px",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "14px",
              right: "14px",
              bottom: "14px",
              left: "14px",
              border: "1px solid #E8DEC9",
              display: "flex",
            }}
          />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "52px",
              height: "52px",
              borderRadius: "9999px",
              backgroundColor: "#E8DEC9",
              border: "1px solid #C5B89E",
              marginBottom: "28px",
            }}
          >
            <div
              style={{
                width: "14px",
                height: "14px",
                borderRadius: "9999px",
                backgroundColor: "#9E7B5E",
                display: "flex",
              }}
            />
          </div>

          <div
            style={{
              fontSize: "16px",
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#7C786B",
              fontFamily: "sans-serif",
              marginBottom: "18px",
              display: "flex",
            }}
          >
            {LETTER_CONFIG.eyebrow}
          </div>

          <div
            style={{
              fontSize: "62px",
              lineHeight: 1.15,
              color: "#2B2A24",
              textAlign: "center",
              marginBottom: "22px",
              display: "flex",
            }}
          >
            {LETTER_CONFIG.title}
          </div>

          <div
            style={{
              width: "64px",
              height: "1.5px",
              backgroundColor: "#C5B89E",
              marginBottom: "22px",
              display: "flex",
            }}
          />

          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.5,
              color: "#545247",
              textAlign: "center",
              maxWidth: "740px",
              display: "flex",
            }}
          >
            {LETTER_CONFIG.subtitle}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
