/** One stable shot: environmental motion must not become a different setting. */
export function animationPrompt(visual: string, narration: string, seconds: number, previous = "", next = "") {
  return `<FIRST_FRAME> Animate this image as one continuous, fixed-camera shot with no cuts. ` +
    `LOCKED SETTING: preserve the background layout, horizon, buildings, riverbanks, colours and character appearance from the first frame throughout the entire clip. Never replace, morph, zoom into or invent a new location. ` +
    `Animate the characters according to this scene: ${visual}. ` +
    (narration ? `Story actions and dialogue to express through gestures, not text or audio: ${narration.slice(0, 900)}. ` : "") +
    (/^\s*[^\n:]{1,60}:\s*\S/m.test(narration) ? `LIP MOVEMENT: lines written as Name: "words" are spoken by that character. Only the named character moves their mouth, forming the words of their own line in the written order and for about as long as the line takes to say; everyone else keeps their mouth closed and listens. Mouths stay closed during narration that has no speaker name. ` : "") +
    `Animate environmental details naturally where they exist: falling waterfall water, continuously flowing river water, gentle wind in foliage, drifting leaves, moving clouds or birds already in the setting. Follow any Background motion instructions in the scene. Keep the scenery itself fixed; do not add unrelated objects. ` +
    (previous ? `Story continuity from the previous scene: ${previous.slice(0, 350)}. Begin naturally after that action, without restarting the story. ` : "") +
    (next ? `The next scene continues with: ${next.slice(0, 350)}. End this shot with a settled pose and ongoing environmental movement suitable for that handoff; do not cut to or show the next scene inside this clip. ` : "") +
    `Keep motion smooth and active for all ${seconds} seconds. For environmental motion use a gentle repeating rhythm and a final composition close to the first frame so the playback handoff is unobtrusive. ` +
    `No camera push-in, no scenery changes, no scene transitions inside the clip. No on-screen text, captions, music, speech or sound.`;
}

/** Preserve the existing camera treatment for videos outside Character Studio. */
export function standardAnimationPrompt(visual: string, narration: string, seconds: number) {
  return `<FIRST_FRAME> Bring this still image to life in a single continuous shot, no scene cuts. ` +
    `Animate the subject naturally and add living environmental motion that fits the scene (for example water currents, drifting particles, swaying plants, moving clouds, flickering light). ` +
    `Scene context: ${visual}. ` +
    (narration ? `What happens in this moment of the story (act it out with the characters: their gestures, expressions and actions must match it; do not show any text): ${narration.slice(0, 900)}. ` : "") +
    `Gentle slow camera push-in. The motion must keep evolving for the full ${seconds} seconds and never repeat or loop. ` +
    `The background and setting must stay exactly the same as the first frame for the whole clip: no new places, no scenery changes, no cuts. Only the characters and small details (leaves, water, light) move. ` +
    `Keep the subject's look, the composition, art style and colours unchanged. Consider micro-detail and natural physics. ` +
    `No on-screen text, no captions. Audio: no music, no dialogue, no sound.`;
}
