import { describe, expect, it } from "vitest";
import { dialogueCaptionAt, speakerColour } from "./dialogueCaptions";

const names = ["Froggy", "Captain Barnaby"];
const text = 'Froggy: "This shell looks seaworthy!"\nCaptain Barnaby: "Then let\'s have a voyage, little captain."';

describe("dialogue captions", () => {
  it("shows the whole first sentence, without the name, while the first speaker talks", () => {
    expect(dialogueCaptionAt(text, names, 0.1)).toEqual({ speaker: "Froggy", text: "This shell looks seaworthy!" });
  });
  it("switches to the next speaker's full sentence later on", () => {
    expect(dialogueCaptionAt(text, names, 0.9)?.speaker).toBe("Captain Barnaby");
  });
  it("gives each character a different colour from the narrator", () => {
    const c = [speakerColour(null, names), speakerColour("Froggy", names), speakerColour("Captain Barnaby", names)];
    expect(new Set(c).size).toBe(3);
  });
});
