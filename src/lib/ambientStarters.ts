import type { AmbientCategory } from "./ambient";
import sound0 from "@/assets/ambient-starters/gentle-rain.mp3.asset.json";
import sound1 from "@/assets/ambient-starters/forest-birds.mp3.asset.json";
import sound2 from "@/assets/ambient-starters/night-crickets.mp3.asset.json";
import sound3 from "@/assets/ambient-starters/gentle-waves.mp3.asset.json";
import sound4 from "@/assets/ambient-starters/flowing-river.mp3.asset.json";
import sound5 from "@/assets/ambient-starters/park-breeze.mp3.asset.json";
import sound6 from "@/assets/ambient-starters/crackling-fire.mp3.asset.json";
import sound7 from "@/assets/ambient-starters/ocean-waves.mp3.asset.json";

/** Public CC0 starter assets are separate from privately uploaded and admin-managed sounds. */
export const AMBIENT_STARTERS = [
  {"id": "ambient-starter-gentle-rain", "title": "Gentle Rain", "category": "rain", "description": "Steady rainfall for a calm background.", "tags": ["rain", "weather", "relaxation"], "audio_path": "starter/gentle-rain.mp3", "duration_seconds": 60, "is_public": true, "disabled": false},
  {"id": "ambient-starter-forest-birds", "title": "Forest Birds", "category": "nature", "description": "Birdsong with a quiet outdoor atmosphere.", "tags": ["birds", "nature", "morning"], "audio_path": "starter/forest-birds.mp3", "duration_seconds": 60, "is_public": true, "disabled": false},
  {"id": "ambient-starter-night-crickets", "title": "Night Crickets", "category": "nature", "description": "Night-time cricket calls.", "tags": ["crickets", "night", "nature"], "audio_path": "starter/night-crickets.mp3", "duration_seconds": 60, "is_public": true, "disabled": false},
  {"id": "ambient-starter-gentle-waves", "title": "Gentle River Waves", "category": "water", "description": "Small waves recorded on the Vistula river.", "tags": ["waves", "river", "water"], "audio_path": "starter/gentle-waves.mp3", "duration_seconds": 60, "is_public": true, "disabled": false},
  {"id": "ambient-starter-flowing-river", "title": "Flowing River", "category": "water", "description": "Water flowing over a low step, with distant wildlife.", "tags": ["river", "stream", "water"], "audio_path": "starter/flowing-river.mp3", "duration_seconds": 60, "is_public": true, "disabled": false},
  {"id": "ambient-starter-park-breeze", "title": "Park Breeze", "category": "nature", "description": "Wind moving through an open park.", "tags": ["wind", "breeze", "nature"], "audio_path": "starter/park-breeze.mp3", "duration_seconds": 60, "is_public": true, "disabled": false},
  {"id": "ambient-starter-crackling-fire", "title": "Crackling Fireplace", "category": "relax", "description": "Popping and crackling fire.", "tags": ["fireplace", "fire", "relaxation"], "audio_path": "starter/crackling-fire.mp3", "duration_seconds": 60, "is_public": true, "disabled": false},
  {"id": "ambient-starter-ocean-waves", "title": "Ocean Waves", "category": "water", "description": "Gentle beach waves rolling onto the shore.", "tags": ["ocean", "beach", "waves"], "audio_path": "starter/ocean-waves.mp3", "duration_seconds": 60, "is_public": true, "disabled": false},
] satisfies { id: string; title: string; category: AmbientCategory; description: string; tags: string[]; audio_path: string; duration_seconds: number; is_public: boolean; disabled: boolean }[];

const urls: Record<string, string> = {
  "starter/gentle-rain.mp3": sound0.url,
  "starter/forest-birds.mp3": sound1.url,
  "starter/night-crickets.mp3": sound2.url,
  "starter/gentle-waves.mp3": sound3.url,
  "starter/flowing-river.mp3": sound4.url,
  "starter/park-breeze.mp3": sound5.url,
  "starter/crackling-fire.mp3": sound6.url,
  "starter/ocean-waves.mp3": sound7.url,
};

/** Resolve only bundled, reviewed starter files, never arbitrary external URLs. */
export function ambientStarterUrl(path: string): string | undefined {
  return Object.prototype.hasOwnProperty.call(urls, path) ? urls[path] : undefined;
}
