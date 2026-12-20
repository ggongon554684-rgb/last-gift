"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { AmbientSoundEngine } from "@/lib/ambient-audio";

export function AmbientAudioToggle() {
  const [enabled, setEnabled] = useState(false);
  const engineRef = useRef<AmbientSoundEngine | null>(null);

  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        engineRef.current?.stop();
        setEnabled(false);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [enabled]);

  const handleToggle = () => {
    if (!engineRef.current) {
      engineRef.current = new AmbientSoundEngine();
    }

    if (enabled) {
      engineRef.current.stop();
      setEnabled(false);
    } else {
      const started = engineRef.current.start();
      setEnabled(started);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Mute ambient music" : "Play gentle ambient music"}
      title={enabled ? "Mute ambient music" : "Play gentle ambient music (off by default)"}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all active:scale-95 ${
        enabled
          ? "border-olive bg-sage-soft text-olive-dark"
          : "border-border-paper bg-card/80 text-ink-muted hover:border-border-strong hover:text-ink"
      }`}
    >
      {enabled ? (
        <Volume2 className="h-4 w-4" aria-hidden="true" />
      ) : (
        <VolumeX className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
