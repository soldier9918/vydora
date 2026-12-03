const SETTINGS = [
  "a sunlit enchanted forest with a winding path and colourful flowers",
  "a cosy village square with cheerful cottages and a fountain",
  "a tropical beach with palm trees, turquoise water and soft sand",
  "an underwater coral reef with sunbeams, bubbles and a sandy seabed",
  "a starry nighttime meadow with glowing fireflies and a gentle moon",
  "a fairytale castle courtyard with banners and a blooming garden",
  "a hillside flower valley with a sparkling stream and distant mountains",
  "a peaceful lakeside garden with lily pads and a wooden bridge",
];

export function backgroundPrompt(description: string, random = Math.random): string {
  const text = description.trim().slice(0, 600) || SETTINGS[Math.floor(random() * SETTINGS.length)];
  return `A background scene for a cartoon story: ${text}. ` +
    `Show only the setting and environment, with no people, animals or characters in it. ` +
    `Leave open ground in the lower foreground where characters can stand. Bright, detailed, high-quality illustration. No text, no watermarks, no logos.`;
}