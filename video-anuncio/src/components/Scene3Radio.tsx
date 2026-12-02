import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Img,
} from "remotion";
import { logoSrc } from "../assets/logo";

export const Scene3Radio: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance spring
  const entrance = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 100 },
  });

  // Outro transition
  const exitOpacity = interpolate(frame, [130, 150], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitScale = interpolate(frame, [130, 150], [1, 0.92], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Rotating disc animation
  const discRotation = frame * 1.8;

  // Pulsing live indicator
  const pulseScale = interpolate(
    Math.sin(frame * 0.2),
    [-1, 1],
    [0.9, 1.25]
  );

  // Equalizer bar heights (24 bars)
  const numBars = 24;
  const bars = Array.from({ length: numBars }).map((_, i) => {
    // Generate organic-looking musical waveform
    const baseWave = Math.sin(frame * 0.22 + i * 0.45);
    const harmonicWave = Math.cos(frame * 0.14 - i * 0.3);
    const combined = Math.abs(baseWave * 0.6 + harmonicWave * 0.4);
    return interpolate(combined, [0, 1], [24, 220]);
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
        opacity: exitOpacity,
        transform: `scale(${exitScale})`,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
    >
      {/* Live Badge */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 24px",
          borderRadius: 999,
          background: "rgba(239, 68, 68, 0.15)",
          border: "1px solid rgba(239, 68, 68, 0.5)",
          backdropFilter: "blur(12px)",
          marginBottom: 28,
          opacity: entrance,
          transform: `translateY(${interpolate(
            entrance,
            [0, 1],
            [30, 0]
          )}px)`,
        }}
      >
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            backgroundColor: "#ef4444",
            transform: `scale(${pulseScale})`,
            boxShadow: "0 0 16px #ef4444",
          }}
        />
        <span
          style={{
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: "0.2em",
            color: "#fca5a5",
          }}
        >
          TRANSMISIÓN EN VIVO · 24 HS
        </span>
      </div>

      {/* Main Title */}
      <div
        style={{
          fontSize: 68,
          fontWeight: 900,
          color: "#ffffff",
          textAlign: "center",
          lineHeight: 1.1,
          letterSpacing: "-0.02em",
          marginBottom: 16,
          opacity: entrance,
        }}
      >
        Radio ICGPM
      </div>

      {/* Subtitle */}
      <div
        style={{
          fontSize: 28,
          color: "rgba(255, 255, 255, 0.75)",
          textAlign: "center",
          maxWidth: 700,
          marginBottom: 60,
          opacity: entrance,
        }}
      >
        Alabanza, adoración y la Palabra de Dios sonando día y noche sin
        interrupciones.
      </div>

      {/* Centerpiece: Glowing Sound Disc with Logo */}
      <div
        style={{
          position: "relative",
          width: 380,
          height: 380,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 70,
        }}
      >
        {/* Ambient Ring Waves */}
        {[1, 2].map((ring) => {
          const waveScale = interpolate(
            (frame * 0.05 + ring * 0.5) % 1,
            [0, 1],
            [1, 1.8]
          );
          const waveOpacity = interpolate(
            (frame * 0.05 + ring * 0.5) % 1,
            [0, 0.8, 1],
            [0.6, 0.2, 0]
          );
          return (
            <div
              key={ring}
              style={{
                position: "absolute",
                width: 360,
                height: 360,
                borderRadius: "50%",
                border: "2px solid rgba(251, 191, 36, 0.6)",
                transform: `scale(${waveScale})`,
                opacity: waveOpacity,
                pointerEvents: "none",
              }}
            />
          );
        })}

        {/* Outer Disc */}
        <div
          style={{
            width: 360,
            height: 360,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, #1e293b 0%, #0f172a 70%, #020617 100%)",
            boxShadow:
              "0 25px 60px rgba(0, 0, 0, 0.8), 0 0 60px rgba(239, 68, 68, 0.3), inset 0 0 0 4px rgba(255, 255, 255, 0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `rotate(${discRotation}deg)`,
          }}
        >
          {/* Vinyl Grooves Texture */}
          <div
            style={{
              position: "absolute",
              width: 300,
              height: 300,
              borderRadius: "50%",
              border: "1px dashed rgba(255, 255, 255, 0.15)",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 240,
              height: 240,
              borderRadius: "50%",
              border: "1px solid rgba(255, 255, 255, 0.08)",
            }}
          />

          {/* Disc Center Label */}
          <div
            style={{
              width: 170,
              height: 170,
              borderRadius: "50%",
              background: "radial-gradient(circle, #ffffff 0%, #fefce8 65%, #fef08a 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 30px rgba(0,0,0,0.8), 0 0 20px rgba(250, 204, 21, 0.4)",
              border: "4px solid #facc15",
            }}
          >
            <Img
              src={logoSrc}
              style={{ width: 105, height: 105, objectFit: "contain" }}
            />
          </div>
        </div>
      </div>

      {/* Modern Audio EQ Spectrum Bars */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: 12,
          height: 240,
          width: "100%",
          padding: "0 40px",
        }}
      >
        {bars.map((height, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              maxWidth: 24,
              height: `${height}px`,
              borderRadius: 12,
              background:
                "linear-gradient(to top, #7f1d1d 0%, #ef4444 50%, #facc15 100%)",
              boxShadow: "0 0 16px rgba(239, 68, 68, 0.5)",
              transition: "height 0.05s ease-out",
            }}
          />
        ))}
      </div>
    </div>
  );
};
