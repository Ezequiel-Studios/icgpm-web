import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { PhoneMockup } from "./PhoneMockup";

export const Scene2Web: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance spring for phone
  const phoneEntrance = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 90, mass: 1 },
  });

  // Outro transition
  const exitOpacity = interpolate(frame, [130, 150], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitScale = interpolate(frame, [130, 150], [1, 0.9], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Smooth 3D tilt rotation
  const rotateY = interpolate(frame, [0, 150], [-12, 6]);
  const rotateX = interpolate(frame, [0, 150], [8, 2]);

  // Page scrolling inside phone
  const scrollProgress = interpolate(frame, [25, 120], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Header text animations
  const headerSpring = spring({
    frame: frame - 5,
    fps,
    config: { damping: 15 },
  });

  // Feature badge springs
  const badge1 = spring({
    frame: frame - 28,
    fps,
    config: { damping: 12, stiffness: 120 },
  });

  const badge2 = spring({
    frame: frame - 50,
    fps,
    config: { damping: 12, stiffness: 120 },
  });

  const badge3 = spring({
    frame: frame - 72,
    fps,
    config: { damping: 12, stiffness: 120 },
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        paddingTop: 120,
        opacity: exitOpacity,
        transform: `scale(${exitScale})`,
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
    >
      {/* Top Header */}
      <div
        style={{
          textAlign: "center",
          marginBottom: 40,
          opacity: headerSpring,
          transform: `translateY(${interpolate(
            headerSpring,
            [0, 1],
            [30, 0]
          )}px)`,
        }}
      >
        <div
          style={{
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: "0.2em",
            color: "#f87171",
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          Experiencia Digital
        </div>
        <div
          style={{
            fontSize: 56,
            fontWeight: 900,
            color: "#ffffff",
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
          }}
        >
          Todo lo que necesitás, <br />
          <span
            style={{
              background: "linear-gradient(90deg, #fef08a, #f59e0b)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            al alcance de tu mano
          </span>
        </div>
      </div>

      {/* Main 3D Phone & Floating Badges Container */}
      <div
        style={{
          position: "relative",
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          perspective: 1200,
        }}
      >
        {/* The 3D tilted Phone */}
        <div
          style={{
            transform: `translateY(${interpolate(
              phoneEntrance,
              [0, 1],
              [400, 0]
            )}px) rotateY(${rotateY}deg) rotateX(${rotateX}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          <PhoneMockup scrollProgress={scrollProgress} />
        </div>

        {/* Floating Badge 1 - Left */}
        <div
          style={{
            position: "absolute",
            left: 50,
            top: 280,
            padding: "18px 26px",
            borderRadius: 24,
            background: "rgba(15, 23, 42, 0.88)",
            border: "1px solid rgba(250, 204, 21, 0.5)",
            backdropFilter: "blur(16px)",
            boxShadow: "0 20px 40px rgba(0, 0, 0, 0.6)",
            display: "flex",
            alignItems: "center",
            gap: 16,
            opacity: badge1,
            transform: `translateX(${interpolate(
              badge1,
              [0, 1],
              [-80, 0]
            )}px) scale(${interpolate(badge1, [0, 1], [0.8, 1])})`,
          }}
        >
          <div style={{ fontSize: 36 }}>📖</div>
          <div>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#ffffff" }}>
              Biblia Digital
            </div>
            <div style={{ fontSize: 18, color: "#94a3b8" }}>
              Leé Salmos y pasajes clave
            </div>
          </div>
        </div>

        {/* Floating Badge 2 - Right */}
        <div
          style={{
            position: "absolute",
            right: 50,
            top: 480,
            padding: "18px 26px",
            borderRadius: 24,
            background: "rgba(15, 23, 42, 0.88)",
            border: "1px solid rgba(239, 68, 68, 0.5)",
            backdropFilter: "blur(16px)",
            boxShadow: "0 20px 40px rgba(0, 0, 0, 0.6)",
            display: "flex",
            alignItems: "center",
            gap: 16,
            opacity: badge2,
            transform: `translateX(${interpolate(
              badge2,
              [0, 1],
              [80, 0]
            )}px) scale(${interpolate(badge2, [0, 1], [0.8, 1])})`,
          }}
        >
          <div style={{ fontSize: 36 }}>🗓️</div>
          <div>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#ffffff" }}>
              Horarios y Cultos
            </div>
            <div style={{ fontSize: 18, color: "#94a3b8" }}>
              Nunca te pierdas una reunión
            </div>
          </div>
        </div>

        {/* Floating Badge 3 - Bottom Left */}
        <div
          style={{
            position: "absolute",
            left: 70,
            bottom: 40,
            padding: "16px 24px",
            borderRadius: 24,
            background: "rgba(15, 23, 42, 0.88)",
            border: "1px solid rgba(59, 130, 246, 0.5)",
            backdropFilter: "blur(16px)",
            boxShadow: "0 20px 40px rgba(0, 0, 0, 0.6)",
            display: "flex",
            alignItems: "center",
            gap: 14,
            opacity: badge3,
            transform: `translateY(${interpolate(
              badge3,
              [0, 1],
              [60, 0]
            )}px) scale(${interpolate(badge3, [0, 1], [0.8, 1])})`,
          }}
        >
          <div style={{ fontSize: 32 }}>⚡</div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#ffffff" }}>
              Rápida y Moderna
            </div>
            <div style={{ fontSize: 16, color: "#94a3b8" }}>
              Sin descargas pesadas
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
