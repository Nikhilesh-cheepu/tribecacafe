"use client";

import { Player } from "@remotion/player";
import { useEffect, useState, type ComponentType } from "react";
import {
  CHARACTER_DURATION,
  CHARACTER_FPS,
  CHARACTER_SIZE,
  CookingCharacter,
  SocialCharacter,
  TicketsCharacter,
  WelcomeCharacter,
} from "@/remotion/compositions";

const comps = {
  welcome: WelcomeCharacter,
  cooking: CookingCharacter,
  tickets: TicketsCharacter,
  social: SocialCharacter,
} as const;

type Mood = keyof typeof comps;

type Props = {
  mood: Mood;
  className?: string;
};

export function CharacterLoop({ mood, className = "" }: Props) {
  const [ready, setReady] = useState(false);
  const Component = comps[mood] as ComponentType;

  useEffect(() => {
    setReady(true);
  }, []);

  return (
    <div className={`character-loop mx-auto aspect-square w-full max-w-[320px] ${className}`}>
      {ready ? (
        <Player
          component={Component}
          durationInFrames={CHARACTER_DURATION}
          compositionWidth={CHARACTER_SIZE.width}
          compositionHeight={CHARACTER_SIZE.height}
          fps={CHARACTER_FPS}
          loop
          autoPlay
          acknowledgeRemotionLicense
          style={{ width: "100%", height: "100%", background: "transparent" }}
          controls={false}
        />
      ) : (
        <div className="h-full w-full bg-bg-2" aria-hidden />
      )}
    </div>
  );
}
