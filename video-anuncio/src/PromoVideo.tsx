import React from "react";
import { Sequence, useCurrentFrame, interpolate } from "remotion";
import { Background } from "./components/Background";
import { Scene1Hook } from "./components/Scene1Hook";
import { Scene2Web } from "./components/Scene2Web";
import { Scene3Radio } from "./components/Scene3Radio";
import { Scene4Cta } from "./components/Scene4Cta";

export const PromoVideo: React.FC = () => {
  const frame = useCurrentFrame();

  // Dynamic ambient color transition across scenes
  const glowColor =
    frame < 105
      ? "#7f1d1d" // Wine red for hook
      : frame < 250
      ? "#1e3a8a" // Deep blue for tech/app showcase
      : frame < 395
      ? "#991b1b" // Vibrant red for live radio
      : "#7f1d1d"; // Warm wine for final CTA

  const secondaryGlow =
    frame < 105
      ? "#d97706"
      : frame < 250
      ? "#b91c1c"
      : frame < 395
      ? "#facc15"
      : "#eab308";

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: "relative",
        backgroundColor: "#07090e",
        overflow: "hidden",
      }}
    >
      {/* Background layer with continuous ambient lighting */}
      <Background glowColor={glowColor} secondaryGlow={secondaryGlow} />

      {/* Escena 1: El Gancho (0s - 3.5s) */}
      <Sequence from={0} durationInFrames={110}>
        <Scene1Hook />
      </Sequence>

      {/* Escena 2: La Web en 3D & Biblia (3.3s - 8.5s) */}
      <Sequence from={100} durationInFrames={155}>
        <Scene2Web />
      </Sequence>

      {/* Escena 3: Radio 24hs & Espectro de Sonido (8.1s - 13.3s) */}
      <Sequence from={245} durationInFrames={155}>
        <Scene3Radio />
      </Sequence>

      {/* Escena 4: Cierre con Logo, Buscador & Horarios (13.0s - 18s) */}
      <Sequence from={390} durationInFrames={150}>
        <Scene4Cta />
      </Sequence>
    </div>
  );
};
