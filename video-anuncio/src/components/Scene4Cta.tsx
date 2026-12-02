import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Img,
} from "remotion";
import { logoSrc } from "../assets/logo";

export const Scene4Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance spring
  const logoSpring = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  const textSpring = spring({
    frame: frame - 15,
    fps,
    config: { damping: 14, stiffness: 90 },
  });

  const urlBarSpring = spring({
    frame: frame - 28,
    fps,
    config: { damping: 12, stiffness: 110 },
  });

  const scheduleSpring = spring({
    frame: frame - 45,
    fps,
    config: { damping: 14, stiffness: 90 },
  });

  // Simulated URL typing effect
  const fullUrl = "icgpm-oficial.web.app";
  const typingChars = Math.floor(
    interpolate(frame, [30, 65], [0, fullUrl.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const displayedUrl = fullUrl.slice(0, typingChars);

  // Blinking cursor
  const showCursor = Math.floor(frame / 8) % 2 === 0;

  // Click ripple effect around frame 72
  const isClicked = frame >= 72;
  const clickScale = spring({
    frame: frame - 72,
    fps,
    config: { damping: 10, stiffness: 200 },
  });

  // Continuous subtle pulse on final button
  const buttonPulse = interpolate(
    Math.sin(frame * 0.15),
    [-1, 1],
    [0.98, 1.03]
  );

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 60px",
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
    >
      {/* Church Logo with Glowing Ring */}
      <div
        style={{
          position: "relative",
          marginBottom: 36,
          opacity: logoSpring,
          transform: `scale(${interpolate(
            logoSpring,
            [0, 1],
            [0.6, 1]
          )})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: -24,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(250, 204, 21, 0.4) 0%, rgba(239, 68, 68, 0.3) 50%, transparent 75%)",
            filter: "blur(25px)",
          }}
        />
        <div
          style={{
            width: 180,
            height: 180,
            borderRadius: "50%",
            backgroundColor: "#ffffff",
            border: "4px solid #facc15",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow:
              "0 20px 50px rgba(0, 0, 0, 0.8), 0 0 35px rgba(250, 204, 21, 0.5)",
          }}
        >
          <Img
            src={logoSrc}
            style={{ width: 125, height: 125, objectFit: "contain" }}
          />
        </div>
      </div>

      {/* Church Name & Location */}
      <div
        style={{
          textAlign: "center",
          marginBottom: 44,
          opacity: textSpring,
          transform: `translateY(${interpolate(
            textSpring,
            [0, 1],
            [30, 0]
          )}px)`,
        }}
      >
        <div
          style={{
            fontSize: 48,
            fontWeight: 900,
            color: "#ffffff",
            letterSpacing: "-0.02em",
            lineHeight: 1.15,
            marginBottom: 8,
          }}
        >
          Iglesia Cristiana de la Gracia
        </div>
        <div
          style={{
            fontSize: 24,
            fontWeight: 700,
            color: "#facc15",
            letterSpacing: "0.25em",
            textTransform: "uppercase",
          }}
        >
          Puerto Madryn
        </div>
      </div>

      {/* Interactive URL Search Bar Mockup */}
      <div
        style={{
          width: "100%",
          maxWidth: 780,
          marginBottom: 44,
          opacity: urlBarSpring,
          transform: `scale(${
            isClicked ? interpolate(clickScale, [0, 1], [0.95, 1]) : 1
          })`,
        }}
      >
        <div
          style={{
            background: "rgba(255, 255, 255, 0.08)",
            border: isClicked
              ? "2px solid #22c55e"
              : "2px solid rgba(255, 255, 255, 0.2)",
            borderRadius: 24,
            padding: "20px 28px",
            display: "flex",
            alignItems: "center",
            gap: 18,
            backdropFilter: "blur(16px)",
            boxShadow: isClicked
              ? "0 0 30px rgba(34, 197, 94, 0.4)"
              : "0 15px 35px rgba(0, 0, 0, 0.4)",
            transition: "border 0.2s, box-shadow 0.2s",
          }}
        >
          <div style={{ fontSize: 28 }}>🔍</div>
          <div
            style={{
              flex: 1,
              fontSize: 32,
              fontWeight: 700,
              color: "#ffffff",
              letterSpacing: "-0.01em",
              display: "flex",
              alignItems: "center",
            }}
          >
            <span>{displayedUrl}</span>
            {showCursor && (
              <span style={{ color: "#facc15", marginLeft: 2 }}>|</span>
            )}
          </div>
          <div
            style={{
              padding: "10px 20px",
              borderRadius: 14,
              backgroundColor: isClicked ? "#22c55e" : "#7f1d1d",
              color: "#ffffff",
              fontSize: 18,
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            {isClicked ? "✓ Listo" : "Ir"}
          </div>
        </div>
      </div>

      {/* Schedule / Invitation Card */}
      <div
        style={{
          width: "100%",
          maxWidth: 780,
          background:
            "linear-gradient(135deg, rgba(127, 29, 29, 0.35) 0%, rgba(15, 23, 42, 0.7) 100%)",
          border: "1px solid rgba(239, 68, 68, 0.3)",
          borderRadius: 28,
          padding: "26px 36px",
          textAlign: "center",
          marginBottom: 44,
          opacity: scheduleSpring,
          transform: `translateY(${interpolate(
            scheduleSpring,
            [0, 1],
            [30, 0]
          )}px)`,
        }}
      >
        <div
          style={{
            fontSize: 20,
            fontWeight: 800,
            color: "#fca5a5",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            marginBottom: 10,
          }}
        >
          ¡Te esperamos en nuestras reuniones!
        </div>
        <div
          style={{
            fontSize: 28,
            fontWeight: 800,
            color: "#ffffff",
            marginBottom: 6,
          }}
        >
          Domingos 10:00 hs · Culto General
        </div>
        <div
          style={{
            fontSize: 22,
            color: "rgba(255, 255, 255, 0.7)",
          }}
        >
          Miércoles 18:00 hs · Estudio Bíblico
        </div>
      </div>

      {/* Main Call to Action Button */}
      <div
        style={{
          opacity: scheduleSpring,
          transform: `scale(${buttonPulse})`,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            padding: "20px 48px",
            borderRadius: 999,
            background:
              "linear-gradient(135deg, #facc15 0%, #eab308 50%, #ca8a04 100%)",
            color: "#0f172a",
            fontSize: 30,
            fontWeight: 900,
            letterSpacing: "-0.01em",
            boxShadow:
              "0 15px 35px rgba(234, 179, 8, 0.4), 0 0 20px rgba(250, 204, 21, 0.3)",
          }}
        >
          <span>📱</span>
          <span>¡Ingresá hoy a la web!</span>
        </div>
      </div>
    </div>
  );
};
