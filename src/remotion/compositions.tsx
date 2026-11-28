"use client";

import { AbsoluteFill } from "remotion";
import { TribecaBuddy, type BuddyMood } from "./TribecaBuddy";

function Scene({ mood }: { mood: BuddyMood }) {
  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <TribecaBuddy mood={mood} />
    </AbsoluteFill>
  );
}

export const WelcomeCharacter = () => <Scene mood="welcome" />;
export const CookingCharacter = () => <Scene mood="cooking" />;
export const TicketsCharacter = () => <Scene mood="tickets" />;
export const SocialCharacter = () => <Scene mood="social" />;

export const CHARACTER_FPS = 30;
export const CHARACTER_DURATION = 90;
export const CHARACTER_SIZE = { width: 420, height: 420 };
