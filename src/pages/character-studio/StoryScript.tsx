import type { StoryScene } from "@/lib/characterStudio";

export default function StoryScript({ title, scenes }: { title: string; scenes: StoryScene[] }) {
  if (!scenes.some((s) => s.narration.trim())) return null;
  return <details className="border-b border-border py-4" open>
    <summary className="cursor-pointer font-display text-lg font-semibold">Full story script</summary>
    <article aria-label="Full story script" className="mt-4 space-y-5 break-words">
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      {scenes.map((scene, i) => <section key={scene.id}>
        <h4 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Scene {i + 1} · {scene.seconds} Seconds</h4>
        <p className="whitespace-pre-line text-sm leading-relaxed">{scene.narration}</p>
      </section>)}
    </article>
  </details>;
}