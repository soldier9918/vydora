import { describe, expect, it } from "vitest";
import { AMBIENT_STARTERS, ambientStarterUrl } from "./ambientStarters";

describe("ambient starter recordings", () => {
  it("provides eight playable public starter recordings without altering uploaded sounds", () => {
    expect(AMBIENT_STARTERS).toHaveLength(8);
    expect(new Set(AMBIENT_STARTERS.map((s) => s.id)).size).toBe(8);
    for (const sound of AMBIENT_STARTERS) {
      expect(sound.duration_seconds).toBe(60);
      expect(sound.is_public).toBe(true);
      expect(ambientStarterUrl(sound.audio_path)).toMatch(/^\/__l5e\/assets-v1\/.+\.mp3$/);
    }
  });
  it("does not resolve private uploads, unreviewed starter paths or arbitrary URLs", () => {
    for (const path of ["user-id/recording.mp3", "library/private.mp3", "starter/unreviewed.mp3", "starter/../private.mp3", "https://example.com/audio.mp3", "__proto__"]) {
      expect(ambientStarterUrl(path)).toBeUndefined();
    }
  });
});