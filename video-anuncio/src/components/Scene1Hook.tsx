import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Img,
} from "remotion";
import { logoSrc } from "../assets/logo";

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance animations
  const logoSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const text1Progress = spring({
    frame: frame - 10,
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const text2Progress = spring({
    frame: frame - 28,
    fps,
    config: { damping: 11, stiffness: 140, mass: 0.8 },
  });

  const subtitleProgress = spring({
    frame: frame - 48,
    fps,
    config: { damping: 18, stiffness: 90 },
  });

  // Outro transition (starts at frame 85)
  const exitOpacity = interpolate(frame, [88, 105], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitScale = interpolate(frame, [88, 105], [1, 0.94], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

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
        textAlign: "center",
        opacity: exitOpacity,
        transform: `scale(${exitScale})`,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
    >
      {/* Church Badge & Mini Logo */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          padding: "14px 32px",
          borderRadius: 999,
          background: "rgba(255, 255, 255, 0.08)",
          border: "1.5px solid rgba(250, 204, 21, 0.5)",
          backdropFilter: "blur(16px)",
          marginBottom: 56,
          opacity: logoSpring,
          transform: `translateY(${interpolate(logoSpring, [0, 1], [40, 0])}px)`,
          boxShadow: "0 10px 40px rgba(0, 0, 0, 0.5), 0 0 25px rgba(250, 204, 21, 0.2)",
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            backgroundColor: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
          }}
        >
          <Img
            src={logoSrc}
            style={{ width: 34, height: 34, objectFit: "contain" }}
          />
        </div>
        <span
          style={{
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: "0.22em",
            color: "#fef08a",
            textTransform: "uppercase",
          }}
        >
          ICGPM · OFICIAL
        </span>
      </div>

      {/* Main Punchy Question/Hook */}
      <div
        style={{
          fontSize: 78,
          fontWeight: 800,
          color: "rgba(255, 255, 255, 0.95)",
          lineHeight: 1.15,
          letterSpacing: "-0.02em",
          marginBottom: 24,
          opacity: text1Progress,
          transform: `translateY(${interpolate(
            text1Progress,
            [0, 1],
            [50, 0]
          )}px)`,
          textShadow: "0 4px 20px rgba(0,0,0,0.6)",
        }}
      >
        El culto termina...
      </div>

      {/* Kinetic Highlight Text */}
      <div
        style={{
          fontSize: 98,
          fontWeight: 900,
          lineHeight: 1.05,
          letterSpacing: "-0.03em",
          background:
            "linear-gradient(135deg, #ffffff 0%, #fde047 35%, #f97316 70%, #dc2626 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          marginBottom: 44,
          opacity: text2Progress,
          transform: `scale(${interpolate(
            text2Progress,
            [0, 1],
            [0.85, 1]
          )}) translateY(${interpolate(text2Progress, [0, 1], [30, 0])}px)`,
          filter: "drop-shadow(0 16px 36px rgba(220, 38, 38, 0.5))",
        }}
      >
        ...la conexión SIGUE.
      </div>

      {/* Subtitle Message */}
      <div
        style={{
          maxWidth: 860,
          fontSize: 38,
          fontWeight: 400,
          color: "rgba(255, 255, 255, 0.8)",
          lineHeight: 1.45,
          opacity: subtitleProgress,
          transform: `translateY(${interpolate(
            subtitleProgress,
            [0, 1],
            [30, 0]
          )}px)`,
        }}
      >
        Conocé la nueva web de la iglesia: Biblia, radio 24hs, horarios y recursos en tu celular.
      </div>

      {/* Indicator Pills */}
      <div
        style={{
          display: "flex",
          gap: 20,
          marginTop: 70,
          opacity: subtitleProgress,
        }}
      >
        {[
          { icon: "📖", label: "Biblia Online" },
          { icon: "📻", label: "Radio 24/7" },
          { icon: "🗓️", label: "Reuniones" },
        ].map((item, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "16px 30px",
              borderRadius: 999,
              background: "rgba(127, 29, 29, 0.4)",
              border: "1.5px solid rgba(239, 68, 68, 0.5)",
              color: "#ffffff",
              fontSize: 26,
              fontWeight: 700,
              boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
            }}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
