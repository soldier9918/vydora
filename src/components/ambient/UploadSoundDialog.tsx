import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { AUDIO_ACCEPT, uploadSound } from "@/lib/useAmbient";

export default function UploadSoundDialog({ open, onOpenChange, onDone }: { open: boolean; onOpenChange: (o: boolean) => void; onDone?: (id: string) => void }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [rights, setRights] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!user || !file) return;
    setBusy(true);
    try {
      const id = await uploadSound(file, { folder: user.id, name: name.trim() || file.name.replace(/\.[^.]+$/, "").slice(0, 80) });
      await qc.invalidateQueries({ queryKey: ["ambient-mine"] });
      toast.success("Sound saved to My Sounds");
      setFile(null); setName(""); setRights(false); onOpenChange(false); onDone?.(id);
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent>
    <DialogHeader><DialogTitle>Upload My Sound</DialogTitle><DialogDescription>MP3, WAV or M4A. Your recordings stay private to your account.</DialogDescription></DialogHeader>
    <div className="space-y-4">
      <div><Label htmlFor="snd-file">Recording</Label><Input id="snd-file" type="file" accept={AUDIO_ACCEPT} onChange={(e) => { const f = e.target.files?.[0] ?? null; setFile(f); if (f && !name) setName(f.name.replace(/\.[^.]+$/, "").slice(0, 80)); }} /></div>
      <div><Label htmlFor="snd-name">Sound name</Label><Input id="snd-name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder="Garden rain, April" /></div>
      <label className="flex items-start gap-2 text-sm"><Checkbox checked={rights} onCheckedChange={(v) => setRights(v === true)} aria-label="I own this recording or have permission to use it" className="mt-0.5" />I own this recording or have permission to use it in my videos.</label>
      <Button className="w-full" disabled={!file || !rights || busy} onClick={submit}><Upload className="h-4 w-4" />{busy ? "Checking your file…" : "Save sound"}</Button>
    </div>
  </DialogContent></Dialog>;
}
