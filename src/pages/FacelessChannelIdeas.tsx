import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Search, X } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { SampleVideoPlayer, SAMPLE_VIDEOS, type VideoSample } from "@/components/SampleVideos";
import { DIRECTORY_FAQS, FACELESS_IDEAS, IDEA_CATEGORIES, facelessIdeaHref, filterFacelessIdeas } from "@/lib/facelessIdeas";
import { saveCreateDraft } from "@/lib/createDraft";

export default function FacelessChannelIdeas() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sample, setSample] = useState<VideoSample | null>(null);
  const ideas = filterFacelessIdeas(query, category);
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="container py-10 md:py-14">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Link to="/guides" className="hover:text-primary">Creator hub</Link><span aria-hidden="true">/</span><span>Channel ideas</span>
        </nav>
        <p className="text-sm font-semibold text-accent">{FACELESS_IDEAS.length} starting points. Your own angle.</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight tracking-normal md:text-5xl">Faceless YouTube channel ideas</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">From ocean mysteries to original fiction, find a subject you can keep exploring. No camera needed — just a story worth telling.</p>
        <p className="mt-4 max-w-2xl text-sm text-muted-foreground">Ideas and drafts are free. New accounts get 20 starter credits; creating a video requires a £5 top-up or subscription. <Link to="/pricing" className="text-primary hover:underline">See pricing</Link></p>

        <section aria-label="Channel ideas" className="mt-10 border-t border-border pt-6">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search aria-hidden="true" className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input aria-label="Search channel ideas" placeholder="Search ideas, topics or stories" value={query} onChange={(event) => setQuery(event.target.value)} className="h-10 pl-10 pr-10" />
              {query && <Button variant="ghost" size="icon" aria-label="Clear search" onClick={() => setQuery("")} className="absolute right-0 top-0 h-10 w-10"><X className="h-4 w-4" /></Button>}
            </div>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger aria-label="Filter by category" className="h-10 sm:w-60"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="All">All categories</SelectItem>{IDEA_CATEGORIES.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="my-5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <p role="status">{ideas.length} {ideas.length === 1 ? "idea" : "ideas"}</p>
            <p>Research effort: editorial guidance, not a ranking or earnings forecast</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ideas.map((item) => <article key={item.id} className="flex min-w-0 flex-col rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/60">
              <p className="text-xs font-semibold text-accent">{item.category}</p>
              <h2 className="mt-3 text-xl font-bold tracking-normal">{item.title}</h2>
              <p className="mt-3 text-sm text-muted-foreground">{item.description}</p>
              <p className="mt-4 text-xs text-muted-foreground">Research effort <span className="ml-1 font-semibold text-foreground">{item.effort}</span></p>
              <details className="my-4 text-sm"><summary className="cursor-pointer text-muted-foreground hover:text-foreground">First video idea</summary><p className="mt-3 leading-relaxed text-muted-foreground">{item.idea}</p></details>
              <Button variant="outline" asChild className="mt-auto w-full justify-between"><Link to={facelessIdeaHref(item)} aria-label={`Make video: ${item.title}`} onClick={() => saveCreateDraft({ topic: item.idea, settings: { tone: item.tone, style: item.style } })}>Make video in this niche<ArrowRight className="h-4 w-4 shrink-0" /></Link></Button>
            </article>)}
          </div>
          {ideas.length === 0 && <div className="py-16 text-center"><h2 className="text-xl font-semibold">No matching ideas</h2><p className="mt-2 text-muted-foreground">Try a different subject or browse all categories.</p><Button variant="outline" className="mt-5" onClick={() => { setQuery(""); setCategory("All"); }}>Reset filters</Button></div>}
        </section>

        <section className="mt-14 border-t border-border pt-10" aria-labelledby="examples-heading">
          <h2 id="examples-heading" className="text-2xl font-bold tracking-normal">A glimpse of a faceless video</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {SAMPLE_VIDEOS.slice(0, 3).map((item) => <Button key={item.video} variant="ghost" onClick={() => setSample(item)} aria-label={`Watch ${item.title}`} className="h-auto min-w-0 flex-col items-start gap-3 whitespace-normal p-0 text-left hover:bg-transparent">
              <img src={item.poster} alt={item.title} loading="lazy" width={960} height={540} className="aspect-video w-full rounded-lg object-cover" />
              <span className="text-sm font-semibold">{item.title}</span><span className="text-xs text-muted-foreground">Watch sample · {item.duration}</span>
            </Button>)}
          </div>
        </section>
        <section className="mt-14 grid gap-8 border-t border-border pt-10 md:grid-cols-2">
          <div><h2 className="text-2xl font-bold tracking-normal">Choose a niche you can make your own</h2><p className="mt-4 text-muted-foreground">Pick a topic you enjoy, define the audience and plan a few different episodes before committing. A narrower subject gives your channel a clearer identity than a mix of unrelated facts.</p><p className="mt-4 text-muted-foreground">Check sources, respect copyright and add your own interpretation. No niche guarantees views, approval for monetisation or ad income.</p></div>
          <div><h2 className="text-2xl font-bold tracking-normal">Build your first channel</h2><ul className="mt-4 space-y-3 text-primary"><li><Link to="/guides/how-to-start-a-faceless-youtube-channel" className="hover:underline">Start a faceless channel, step by step →</Link></li><li><Link to="/guides/best-faceless-youtube-niches" className="hover:underline">How to choose a faceless niche →</Link></li><li><Link to="/guides/youtube-monetization-faceless-ai-channels" className="hover:underline">Understand YouTube monetisation →</Link></li></ul></div>
        </section>
        <section className="mt-14 max-w-3xl border-t border-border pt-10" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="text-2xl font-bold tracking-normal">Questions about faceless channels</h2>
          <Accordion type="multiple" className="mt-5">{DIRECTORY_FAQS.map(([question, answer], index) => <AccordionItem key={question} value={String(index)}><AccordionTrigger className="gap-4 text-left">{question}</AccordionTrigger><AccordionContent className="leading-relaxed text-muted-foreground">{answer}</AccordionContent></AccordionItem>)}</Accordion>
        </section>
      </main>
      <SiteFooter />
      <SampleVideoPlayer sample={sample} onClose={() => setSample(null)} />
    </div>
  );
}