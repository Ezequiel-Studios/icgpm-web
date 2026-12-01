import React from "react";
import { interpolate, useCurrentFrame, Img } from "remotion";
import { logoSrc } from "../assets/logo";

interface PhoneMockupProps {
  scrollProgress?: number; // 0 to 1
}

export const PhoneMockup: React.FC<PhoneMockupProps> = ({
  scrollProgress = 0,
}) => {
  const frame = useCurrentFrame();

  // Scroll offset in pixels inside the phone screen
  const scrollY = interpolate(scrollProgress, [0, 1], [0, 360]);

  return (
    <div
      style={{
        position: "relative",
        width: 500,
        height: 1000,
        background: "#0f172a",
        borderRadius: 56,
        padding: 12,
        boxShadow:
          "0 35px 80px -15px rgba(0, 0, 0, 0.9), 0 0 0 2px rgba(255, 255, 255, 0.12), inset 0 0 0 3px rgba(0, 0, 0, 0.8)",
        overflow: "hidden",
      }}
    >
      {/* Screen Frame Bezel */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: 46,
          background: "#ffffff",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Dynamic Island / Notch */}
        <div
          style={{
            position: "absolute",
            top: 10,
            left: "50%",
            transform: "translateX(-50%)",
            width: 120,
            height: 28,
            backgroundColor: "#000000",
            borderRadius: 20,
            zIndex: 50,
          }}
        />

        {/* Mobile Status Bar */}
        <div
          style={{
            height: 44,
            padding: "0 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 13,
            fontWeight: 700,
            color: "#1e293b",
            zIndex: 40,
            backgroundColor: "#f8fafc",
          }}
        >
          <span>9:41</span>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <span style={{ fontSize: 11 }}>5G</span>
            <span>100%</span>
          </div>
        </div>

        {/* Mini Browser Bar */}
        <div
          style={{
            height: 48,
            padding: "0 16px",
            display: "flex",
            alignItems: "center",
            gap: 8,
            backgroundColor: "#f1f5f9",
            borderBottom: "1px solid #e2e8f0",
            zIndex: 40,
          }}
        >
          <div
            style={{
              flex: 1,
              height: 32,
              backgroundColor: "#ffffff",
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              fontSize: 12,
              fontWeight: 600,
              color: "#475569",
            }}
          >
            <span style={{ color: "#16a34a", fontSize: 10 }}>🔒</span>
            <span>icgpm-oficial.web.app</span>
          </div>
        </div>

        {/* Scrollable Web Page Content */}
        <div
          style={{
            flex: 1,
            position: "relative",
            overflow: "hidden",
            backgroundColor: "#ffffff",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -scrollY,
              left: 0,
              width: "100%",
              transition: "top 0.1s linear",
            }}
          >
            {/* Nav Header */}
            <div
              style={{
                height: 64,
                padding: "0 20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderBottom: "1px solid #f1f5f9",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Img
                  src={logoSrc}
                  style={{ width: 32, height: 32, objectFit: "contain" }}
                />
                <span
                  style={{
                    fontSize: 18,
                    fontWeight: 900,
                    color: "#7f1d1d",
                    letterSpacing: "-0.03em",
                  }}
                >
                  ICGPM
                </span>
              </div>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 6,
                  backgroundColor: "#fee2e2",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 3,
                }}
              >
                <div style={{ width: 16, height: 2, background: "#7f1d1d" }} />
                <div style={{ width: 16, height: 2, background: "#7f1d1d" }} />
                <div style={{ width: 16, height: 2, background: "#7f1d1d" }} />
              </div>
            </div>

            {/* Hero Banner */}
            <div
              style={{
                background: "linear-gradient(135deg, #7f1d1d 0%, #450a0a 100%)",
                color: "#ffffff",
                padding: "36px 20px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.15em",
                  color: "#fef08a",
                  textTransform: "uppercase",
                  marginBottom: 8,
                }}
              >
                Puerto Madryn · Chubut
              </div>
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 900,
                  lineHeight: 1.15,
                  marginBottom: 12,
                }}
              >
                Bienvenido a Casa
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: "rgba(255, 255, 255, 0.85)",
                  lineHeight: 1.4,
                  marginBottom: 20,
                }}
              >
                Una iglesia centrada en la gracia de Dios y la fidelidad a Su
                Palabra.
              </div>
              <div
                style={{
                  display: "inline-block",
                  backgroundColor: "#ffffff",
                  color: "#7f1d1d",
                  padding: "10px 20px",
                  borderRadius: 999,
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                Conocé Más
              </div>
            </div>

            {/* Schedule Card */}
            <div style={{ padding: "20px" }}>
              <div
                style={{
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: 16,
                  padding: 16,
                  boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    color: "#991b1b",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    marginBottom: 6,
                  }}
                >
                  🗓️ Días y Horarios
                </div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: "#0f172a",
                    marginBottom: 4,
                  }}
                >
                  Domingos 10:00 hs
                </div>
                <div
                  style={{
                    fontSize: 14,
                    color: "#64748b",
                    marginBottom: 12,
                  }}
                >
                  Culto General de Adoración y Prédica
                </div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: "#0f172a",
                    marginBottom: 4,
                  }}
                >
                  Miércoles 18:00 hs
                </div>
                <div style={{ fontSize: 14, color: "#64748b" }}>
                  Estudio Bíblico y Oración
                </div>
              </div>
            </div>

            {/* Bible Verse Card */}
            <div style={{ padding: "0 20px 24px 20px" }}>
              <div
                style={{
                  background:
                    "linear-gradient(135deg, #fefce8 0%, #fef08a 100%)",
                  border: "1px solid #facc15",
                  borderRadius: 16,
                  padding: 18,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    color: "#854d0e",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    marginBottom: 6,
                  }}
                >
                  📖 Palabra del Día
                </div>
                <div
                  style={{
                    fontFamily: "serif",
                    fontStyle: "italic",
                    fontSize: 15,
                    lineHeight: 1.5,
                    color: "#713f12",
                    marginBottom: 8,
                  }}
                >
                  “Lámpara es a mis pies tu palabra, y lumbrera a mi camino.”
                </div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#a16207",
                    textAlign: "right",
                  }}
                >
                  — Salmos 119:105
                </div>
              </div>
            </div>

            {/* Radio 24hs Quick Bar */}
            <div style={{ padding: "0 20px 40px 20px" }}>
              <div
                style={{
                  backgroundColor: "#0f172a",
                  borderRadius: 16,
                  padding: "16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  color: "#ffffff",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: "#ef4444",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 16,
                    }}
                  >
                    ▶
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>
                      Radio ICGPM
                    </div>
                    <div style={{ fontSize: 11, color: "#94a3b8" }}>
                      Transmitiendo en vivo
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    padding: "4px 8px",
                    borderRadius: 6,
                    backgroundColor: "#ef4444",
                    fontSize: 10,
                    fontWeight: 800,
                  }}
                >
                  EN VIVO
                </div>
              </div>
            </div>

            {/* Recent Sermons Card */}
            <div style={{ padding: "0 20px 20px 20px" }}>
              <div
                style={{
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: 16,
                  padding: 16,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    color: "#0284c7",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    marginBottom: 6,
                  }}
                >
                  🎧 Prédicas Recientes
                </div>
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: "#0f172a",
                    marginBottom: 4,
                  }}
                >
                  La Gracia que Transforma
                </div>
                <div style={{ fontSize: 13, color: "#64748b" }}>
                  Serie expositiva en el libro de Romanos
                </div>
              </div>
            </div>

            {/* Confesión 1689 Card */}
            <div style={{ padding: "0 20px 60px 20px" }}>
              <div
                style={{
                  background: "#fff1f2",
                  border: "1px solid #fecdd3",
                  borderRadius: 16,
                  padding: 16,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    color: "#9f1239",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    marginBottom: 6,
                  }}
                >
                  📜 Confesión de Fe 1689
                </div>
                <div style={{ fontSize: 13, color: "#881337", lineHeight: 1.4 }}>
                  Nuestra herencia doctrinal histórica accesible desde el celular.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
