import React from "react";
import { Composition } from "remotion";
import { PromoVideo } from "./PromoVideo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PromoICGPM"
        component={PromoVideo}
        durationInFrames={540} // 18 segundos a 30 FPS
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
