ALTER TABLE public.characters ADD COLUMN voice text;
ALTER TABLE public.videos ADD COLUMN voice_cast jsonb;
COMMENT ON COLUMN public.videos.voice_cast IS 'Map of speaker name to TTS voice id for dialogue lines ("Name: text") in scene narration.';