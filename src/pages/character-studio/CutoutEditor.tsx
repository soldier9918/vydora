import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Redo2, RotateCcw, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { clearWhiteAt } from "@/lib/characterCutout";

const MAX_HISTORY = 20;

/** Click any white area left in a character image to make it see-through. */
export function CutoutEditor({ src, fileName, onApply, onClose }: { src: string; fileName: string; onApply: (file: File) => void; onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const original = useRef<ImageData | null>(null);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = canvas.current!; c.width = img.naturalWidth; c.height = img.naturalHeight;
      const ctx = c.getContext("2d", { willReadFrequently: true })!; ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, c.width, c.height);
      original.current = data; setHistory([data]); setStep(0); setLoading(false);
    };
    img.onerror = () => { toast.error("Couldn't open this image for editing."); onClose(); };
    img.src = src;
  }, [src, onClose]);

  useEffect(() => { const d = history[step]; if (d && canvas.current) canvas.current.getContext("2d")!.putImageData(d, 0, 0); }, [history, step]);

  const click = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cur = history[step]; if (!cur || busy) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * cur.width, y = ((e.clientY - r.top) / r.height) * cur.height;
    const out = clearWhiteAt({ data: cur.data, width: cur.width, height: cur.height }, x, y);
    if (out.data.every((v, i) => v === cur.data[i])) return toast.info("That spot isn't white, so nothing was removed.");
    const next = new ImageData(new Uint8ClampedArray(out.data), out.width, out.height);
    const kept = history.slice(0, step + 1).concat(next).slice(-MAX_HISTORY);
    setHistory(kept); setStep(kept.length - 1);
  };

  const apply = async () => {
    setBusy(true);
    try {
      const blob = await new Promise<Blob>((res, rej) => canvas.current!.toBlob((b) => (b ? res(b) : rej(new Error())), "image/png"));
      onApply(new File([blob], fileName.replace(/\.\w+$/, "") + ".png", { type: "image/png" }));
    } catch { toast.error("Couldn't save your changes."); setBusy(false); }
  };

  return <Dialog open onOpenChange={(o) => { if (!o && !busy) onClose(); }}>
    <DialogContent className="max-h-[92dvh] w-[calc(100%-2rem)] overflow-y-auto sm:max-w-3xl">
      <DialogHeader className="text-left"><DialogTitle className="font-display text-2xl">Remove white areas</DialogTitle>
        <DialogDescription>Click any white area you want gone, such as gaps between arms or legs. Only white touching the spot you click is removed.</DialogDescription></DialogHeader>
      <div className="relative flex min-h-64 items-center justify-center rounded-md border border-border bg-[repeating-conic-gradient(hsl(var(--muted))_0%_25%,transparent_0%_50%)] bg-[length:16px_16px] p-2">
        {loading && <Loader2 className="absolute h-6 w-6 animate-spin" />}
        <canvas ref={canvas} onClick={click} aria-label="Character image, click a white area to remove it" className="max-h-[60dvh] max-w-full cursor-crosshair object-contain" />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" disabled={step === 0} onClick={() => setStep((s) => s - 1)}><Undo2 className="h-4 w-4" />Undo</Button>
        <Button type="button" variant="outline" size="sm" disabled={step >= history.length - 1} onClick={() => setStep((s) => s + 1)}><Redo2 className="h-4 w-4" />Redo</Button>
        <Button type="button" variant="ghost" size="sm" disabled={history.length <= 1} onClick={() => { if (original.current) { setHistory([original.current]); setStep(0); } }}><RotateCcw className="h-4 w-4" />Start over</Button>
        <div className="ml-auto flex gap-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="button" onClick={apply} disabled={busy || loading || step === 0}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Apply</Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>;
}
