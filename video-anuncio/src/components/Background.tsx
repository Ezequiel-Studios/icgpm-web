import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

interface BackgroundProps {
  glowColor?: string;
  secondaryGlow?: string;
}

export const Background: React.FC<BackgroundProps> = ({
  glowColor = "#7f1d1d", // Red 900
  secondaryGlow = "#d97706", // Amber 600
}) => {
  const frame = useCurrentFrame();

  // Subtle floating motion for light orbs
  const orb1Y = interpolate(
    Math.sin(frame * 0.03),
    [-1, 1],
    [-40, 40]
  );
  const orb1X = interpolate(
    Math.cos(frame * 0.025),
    [-1, 1],
    [-30, 30]
  );

  const orb2Y = interpolate(
    Math.cos(frame * 0.035),
    [-1, 1],
    [30, -30]
  );
  const orb2X = interpolate(
    Math.sin(frame * 0.02),
    [-1, 1],
    [40, -40]
  );

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundColor: "#07090e",
        overflow: "hidden",
        zIndex: 0,
      }}
    >
      {/* Deep subtle gradient background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 20%, #151b2c 0%, #07090e 70%, #030407 100%)",
        }}
      />

      {/* Primary animated ambient glow orb */}
      <div
        style={{
          position: "absolute",
          top: "20%",
          left: "50%",
          width: 900,
          height: 900,
          borderRadius: "50%",
          transform: `translate(-50%, -50%) translate(${orb1X}px, ${orb1Y}px)`,
          background: `radial-gradient(circle, ${glowColor}66 0%, ${glowColor}00 70%)`,
          filter: "blur(90px)",
          opacity: 0.85,
        }}
      />

      {/* Secondary accent glow orb */}
      <div
        style={{
          position: "absolute",
          bottom: "15%",
          right: "10%",
          width: 750,
          height: 750,
          borderRadius: "50%",
          transform: `translate(${orb2X}px, ${orb2Y}px)`,
          background: `radial-gradient(circle, ${secondaryGlow}44 0%, ${secondaryGlow}00 70%)`,
          filter: "blur(100px)",
          opacity: 0.65,
        }}
      />

      {/* Elegant high-tech grid / dot pattern */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(255, 255, 255, 0.08) 1.5px, transparent 1.5px)",
          backgroundSize: "48px 48px",
          opacity: 0.4,
          maskImage:
            "radial-gradient(ellipse at center, black 40%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 40%, transparent 80%)",
        }}
      />

      {/* Vignette border */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          boxShadow: "inset 0 0 160px rgba(0, 0, 0, 0.85)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
