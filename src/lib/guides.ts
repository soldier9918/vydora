export type Guide = {
  slug: string; title: string; description: string; h1: string; intro: string; readMins: number;
  sections: { heading: string; paras: string[]; list?: string[] }[];
  related: { label: string; to: string };
  sources?: { label: string; url: string }[];
};

export const GUIDES: Guide[] = [
  {
    slug: "youtube-monetization-faceless-ai-channels", readMins: 7,
    title: "Can You Monetise a Faceless AI YouTube Channel? (2026 Guide) – Vydora",
    description: "How YouTube's Partner Program treats AI and faceless videos, what 'reused' and 'inauthentic' content means, and how to stay eligible.",
    h1: "Can you monetise a faceless AI YouTube channel?",
    intro: "Yes, faceless channels can join the YouTube Partner Program. What matters is not whether you show your face or use AI, but whether your videos are original and add value. Here's what that means in practice.",
    sections: [
      { heading: "The basic eligibility rules", paras: [
        "To apply for the YouTube Partner Program you need to meet YouTube's subscriber and watch-time thresholds, follow the community guidelines and have two-step verification on. YouTube updates these numbers, so always check the official YouTube Help page before planning around them.",
      ]},
      { heading: "What YouTube means by reused or inauthentic content", paras: [
        "YouTube can refuse or remove monetisation for channels that mostly upload content that is copied, mass-produced or repetitive with little change between videos. Using AI is not banned; uploading near-identical template videos at high volume is the risk.",
      ], list: [
        "Avoid re-uploading other people's videos or reading out other people's articles word for word.",
        "Avoid dozens of videos that differ only by a swapped keyword.",
        "Do add your own angle, research, structure and opinions.",
      ]},
      { heading: "How to make AI videos that count as original", paras: [
        "Treat AI as your production team, not your writer of record. Edit the script so it sounds like you, cut weak scenes, and add facts you checked yourself.",
        "With Vydora you can rewrite any scene, switch on real-facts mode to get sources, choose your own voice and music, and add intro and outro cards so every video carries your brand.",
      ]},
      { heading: "Disclose realistic AI content", paras: [
        "YouTube asks creators to label realistic altered or synthetic content that viewers could mistake for real people, places or events. Illustrated scenes and obviously stylised visuals usually don't need it, but when in doubt, tick the disclosure box in YouTube Studio.",
      ]},
    ],
    related: { label: "Start a faceless channel", to: "/faceless-youtube-channel" },
    sources: [
      { label: "YouTube Help: YouTube Partner Programme overview and eligibility", url: "https://support.google.com/youtube/answer/72851" },
      { label: "YouTube Help: YouTube channel monetisation policies", url: "https://support.google.com/youtube/answer/1311392" },
      { label: "YouTube Help: Disclosing the use of altered or synthetic content", url: "https://support.google.com/youtube/answer/14328491" },
    ],
  },
  {
    slug: "best-faceless-youtube-niches", readMins: 6,
    title: "Best Faceless YouTube Niches in 2026 – Ideas That Work | Vydora",
    description: "Faceless YouTube niche ideas that suit narrated videos: history, mysteries, science, finance explainers, tech and storytelling, with tips for each.",
    h1: "The best faceless YouTube niches (and how to pick yours)",
    intro: "The best niche is one you can make lots of good videos about, that people actively search for, and that suits narration over visuals. Here are the niches that fit faceless channels best.",
    sections: [
      { heading: "1. History and forgotten stories", paras: ["Evergreen topics that keep getting views years later. Strong hooks come from surprising details. Use real-facts mode and cite your sources."] },
      { heading: "2. Mysteries and unsolved cases", paras: ["Suspense keeps people watching. Structure each video as a question you answer at the end, and avoid making claims about real living people you can't back up."] },
      { heading: "3. Science and space", paras: ["Huge curiosity-driven audience. Explain one idea per video clearly, using visuals to show scale."] },
      { heading: "4. Personal finance explainers", paras: ["Advertisers value finance audiences. Stick to education, not personal advice, and add a short disclaimer."] },
      { heading: "5. Tech and AI news", paras: ["Fast-moving and searchable. Speed matters, so a quick workflow helps you publish while a topic is hot."] },
      { heading: "6. Top-10 lists and comparisons", paras: ["Easy to binge and easy to turn into Shorts. Make each item genuinely useful rather than padding."] },
      { heading: "7. Storytelling and fiction", paras: ["Original short stories, myths and folklore. Your writing is the product, so spend time on the script."] },
      { heading: "How to choose", paras: ["Write down 20 video ideas for a niche. If that feels hard, pick another. Then make three videos and see which one viewers watch longest in YouTube Analytics."] },
    ],
    related: { label: "Start a faceless channel", to: "/faceless-youtube-channel" },
  },
  {
    slug: "youtube-shorts-hooks", readMins: 5,
    title: "How to Hook Viewers in the First 3 Seconds of a YouTube Short – Vydora",
    description: "Practical hook formulas, pacing and caption tips to stop the scroll on YouTube Shorts, TikTok and Reels.",
    h1: "How to hook viewers in the first 3 seconds of a Short",
    intro: "On Shorts, viewers decide almost instantly whether to keep watching. Your first line and first image do most of the work. These formulas help.",
    sections: [
      { heading: "Five hook formulas", paras: ["Start with one of these and cut any greeting or intro:"], list: [
        "The surprising fact: “This island has more cats than people.”",
        "The question: “Why do planes never fly over the Pacific?”",
        "The promise: “Three money habits that save you £1,000 a year.”",
        "The mistake: “You've been boiling pasta wrong.”",
        "The countdown: “Number one will surprise you.” Then deliver.",
      ]},
      { heading: "Pacing", paras: ["Change the picture every two to three seconds. Keep sentences short. End on a strong line or loop back to the opening so viewers rewatch."] },
      { heading: "Captions and motion", paras: ["Many people watch Shorts with the sound low. Big on-screen captions and moving visuals keep them hooked. Vydora adds both automatically."] },
      { heading: "Turn long videos into Shorts", paras: ["Your best long-form moments make great Shorts. In Vydora, “Remix for Shorts” copies a video into vertical format without using more credits."] },
    ],
    related: { label: "Make a Short", to: "/youtube-shorts-maker" },
  },
  {
    slug: "turn-blog-posts-into-youtube-videos", readMins: 5,
    title: "How to Turn Blog Posts into YouTube Videos (Step by Step) – Vydora",
    description: "Repurpose blog posts, newsletters and articles into narrated YouTube videos: rewriting for speech, structure, visuals and crediting sources.",
    h1: "How to turn blog posts into YouTube videos",
    intro: "If you already write blog posts or newsletters, you're sitting on a library of video ideas. Repurposing them reaches people who'd rather watch than read.",
    sections: [
      { heading: "1. Pick posts that already perform", paras: ["Start with articles that get steady search traffic. If people search for it on Google, they often search YouTube too."] },
      { heading: "2. Rewrite for listening", paras: ["Written text is dense. Spoken scripts need shorter sentences, a hook in the first line and a clear payoff. Vydora's Article to Video does this rewrite for you, and you can edit every line."] },
      { heading: "3. One idea per scene", paras: ["Split the script so each scene shows one point. That keeps visuals relevant and pacing tight."] },
      { heading: "4. Link both ways", paras: ["Put the article link in the video description and embed the video in the article. Both pages benefit."] },
      { heading: "5. Respect copyright", paras: ["Only repurpose content you wrote or have permission to adapt. For news stories, add your own commentary and credit the source."] },
    ],
    related: { label: "Try Article to Video", to: "/article-to-video" },
  },
  {
    slug: "how-to-plan-a-youtube-series", readMins: 5,
    title: "How to Plan a YouTube Series People Binge – Vydora",
    description: "How to plan a YouTube series: choosing a theme, episode structure, consistent visuals, playlists and upload schedules.",
    h1: "How to plan a YouTube series people binge-watch",
    intro: "A series turns one-time viewers into returning subscribers. When each episode leads naturally to the next, YouTube has more reasons to recommend your channel.",
    sections: [
      { heading: "Choose a theme with depth", paras: ["A good series theme has at least six strong episodes in it. “Lost civilisations” works; “the colour blue” might not."] },
      { heading: "Give every episode the same shape", paras: ["Use a recognisable structure: a cold open, the story, a twist and a teaser for the next episode. Viewers learn what to expect and stay longer."] },
      { heading: "Keep the look consistent", paras: ["Use the same intro card, music mood and visual style across episodes. Vydora's Series generator gives every episode a shared visual motif."] },
      { heading: "Use playlists and end screens", paras: ["Put the series in a playlist and point each end screen to the next episode."] },
      { heading: "Stick to a schedule", paras: ["Weekly is realistic for most creators. Planning the whole series up front makes it much easier to keep."] },
    ],
    related: { label: "Plan a series", to: "/youtube-series-generator" },
  },
  {
    slug: "automate-youtube-channel-with-ai", readMins: 6,
    title: "How to Automate a YouTube Channel with AI (2026 Guide) – Vydora",
    description: "Plan videos in advance, batch-produce them and schedule YouTube releases so your channel posts consistently, without losing quality or control.",
    h1: "How to automate a YouTube channel with AI (without losing control)",
    intro: "Consistency is one of the biggest drivers of channel growth, but posting on time every week is hard. Automation helps most with planning and publishing, while you keep the final say on every video.",
    sections: [
      { heading: "What to automate, and what not to", paras: [
        "Good automation removes repetitive work: remembering what to make next, uploading files, filling in titles and tags and pressing publish at the right hour.",
        "It should not remove your judgement. Fully unattended channels that upload near-identical videos risk YouTube's reused and inauthentic content rules. Keep a human check on every script.",
      ]},
      { heading: "Step 1: Build a content plan", paras: [
        "Write down a month of topics at once. Batch planning gives you a clearer channel direction and means you never sit in front of a blank page on upload day.",
        "In Vydora's Autopilot page you add each topic with a date to make it and an optional date to go live. Your video settings, such as voice, style, length and music, are saved with the plan. Planning is free and uses no credits.",
      ]},
      { heading: "Step 2: Let the videos make themselves", paras: [
        "When a plan's date arrives, Vydora makes the video automatically on its servers using your saved settings, even if your browser is closed. You can watch its progress on the Autopilot page.",
        "Credits are spent only when each video is made. If you don't have enough, that video is skipped and you are told, so you are never charged twice. Autopilot videos can be up to 20 Minutes long.",
      ]},
      { heading: "Step 3: Schedule your YouTube releases", paras: [
        "If you give Autopilot permission, it uploads the finished video to your own channel as private and YouTube makes it public at the time you picked. Without permission nothing is uploaded, and you can publish from the editor yourself.",
      ], list: [
        "Pick a regular slot, for example every Tuesday and Friday at 6 pm in your audience's time zone.",
        "Schedule at least a few days ahead so you have a buffer.",
        "Check YouTube Studio analytics to find when your viewers are online.",
      ]},
      { heading: "Keep quality high", paras: [
        "Edit each script so it has your angle, switch on real facts for factual topics and keep your branding consistent with intro and outro cards. Automation should give you more time for these steps, not replace them.",
      ]},
    ],
    related: { label: "Try Autopilot", to: "/youtube-autopilot" },
  },
  {
    slug: "ai-product-video-ads", readMins: 6,
    title: "How to Make AI Product Video Ads from a Website or Photo – Vydora",
    description: "Turn a product page, website or product photos into a narrated video ad for YouTube, Shorts, TikTok and Reels. Frameworks, lengths and CTA tips.",
    h1: "How to make product video ads with AI from your website or photos",
    intro: "Video ads used to need a script writer, a voice artist and an editor. Now you can start from your own product page or a few photos and get a narrated advert in minutes. Here is how to make one that actually sells.",
    sections: [
      { heading: "Start from what you already have", paras: [
        "Your product page already explains what you sell, who it is for and why it is better. Vydora's Product Ads reads the page you link and writes the ad from those details, or you can type a short description instead.",
        "Upload your own product photos or website screenshots and they appear on the first scenes in order, so viewers see the real product. AI fills the remaining scenes.",
      ]},
      { heading: "Pick an ad framework", paras: ["Proven structures make ads easier to follow:"], list: [
        "Problem → Solution: name a frustration, then show your product fixing it.",
        "Feature tour: walk through three or four key features.",
        "Launch or special offer: short, energetic and built around news.",
        "Before & after: show the change your customer experiences.",
      ]},
      { heading: "Choose the right shape and length", paras: [
        "Use 9:16 for YouTube Shorts, TikTok and Reels, and 16:9 for YouTube in-stream ads and websites. Short ads of 15 to 45 seconds usually hold attention best; longer explainers suit warmer audiences. In Vydora, product ads can be up to 5 Minutes long with up to 20 scenes (Free accounts: up to 2 Minutes and 6 scenes).",
      ]},
      { heading: "Hook fast, end with one clear action", paras: [
        "The first three seconds decide whether people keep watching, so open with a benefit or a question. End on one call to action, such as visiting your site or starting a free trial.",
      ]},
      { heading: "Stay honest", paras: [
        "Only claim what your product really does. Vydora is told to use features and prices from your page or description and not invent reviews, but always read the script before publishing and follow each ad platform's policies.",
      ]},
    ],
    related: { label: "Make a product ad", to: "/ai-product-ads" },
  },
  {
    slug: "make-ai-voiceover-videos-from-a-script", readMins: 5,
    title: "How to Turn a Script into an AI Voiceover Video | Vydora",
    description: "Write for the ear, split your script into scenes, choose a narrator and pace, then check every line. A practical guide to narrated AI videos.",
    h1: "How to turn a script into an AI voiceover video",
    intro: "A good narrated video starts with a script written to be heard, not read. This guide covers how to write it, how to break it into scenes and how to get a natural-sounding voiceover.",
    sections: [
      { heading: "Write for listening", paras: [
        "Spoken scripts need shorter sentences than articles. Say one idea per sentence, open with the most interesting point, and read it out loud once: anything you stumble on, a voice will stumble on too.",
      ], list: [
        "Spell out numbers and abbreviations the way they should be said.",
        "Cut brackets and long lists; they sound awkward when read aloud.",
        "End with a clear closing line instead of fading out.",
      ]},
      { heading: "Split it into scenes", paras: [
        "Each scene should carry one picture and one or two sentences. Scenes of a few seconds keep viewers watching; very long scenes on one still image feel slow.",
        "In Vydora you can paste your own script or let it write one from an idea. Either way it is split into scenes you can edit, reorder or delete before anything is made.",
      ]},
      { heading: "Choose a narrator and pace", paras: [
        "Pick a voice that suits the topic: calm for history and science, warmer for stories, brisk for Shorts. Listen to a few before deciding.",
        "In Vydora every narrator has a free preview, you can ask for an accent, and narration speed can be changed afterwards without recording again or spending credits.",
      ]},
      { heading: "Check every line before you publish", paras: [
        "AI voices sometimes mispronounce names or place stress oddly. Listen to the whole video once. In Vydora you can edit a single scene's text and redo just that voiceover, which uses credits for that scene only.",
        "If the script states facts, check them. Vydora's “Use real facts” option lists the web sources it used so you can verify them.",
      ]},
    ],
    related: { label: "Make a narrated video", to: "/ai-voiceover-video-maker" },
  },
  {
    slug: "use-ai-video-tools-responsibly-on-youtube", readMins: 6,
    title: "How to Use AI Video Tools Responsibly on YouTube | Vydora",
    description: "Disclosure of realistic AI content, avoiding reused content, copyright, made-for-kids settings and fact-checking: what YouTube asks of creators using AI.",
    h1: "How to use AI video tools responsibly on YouTube",
    intro: "YouTube allows AI-made videos, but it has rules about labelling, originality and copyright. Following them protects your channel and your viewers' trust. This is general guidance, not legal advice; YouTube's own Help pages are the final word.",
    sections: [
      { heading: "Label realistic AI content", paras: [
        "YouTube asks creators to disclose content that is meaningfully altered or synthetic and looks realistic, for example a real person appearing to say something they didn't, or a realistic depiction of an event that never happened. Clearly stylised, animated or illustrative visuals generally don't need a label.",
        "When you publish from Vydora you can tick the altered or synthetic content option, and it is sent to YouTube with your upload.",
      ]},
      { heading: "Make each video original", paras: [
        "YouTube's monetisation policies cover reused content and mass-produced, repetitive videos. The safest approach is to give every video its own research, structure and point of view rather than swapping one keyword between near-identical uploads.",
      ]},
      { heading: "Respect copyright", paras: [
        "Only adapt articles, stories and scripts you wrote or have permission to use. Fair use is decided case by case and depends on factors such as how much you use and how much you transform it, so don't rely on it as a shortcut.",
        "Vydora's built-in music is composed for you and stock clips come from Pixabay with the credit saved. Anything you upload yourself is your responsibility.",
      ]},
      { heading: "Set the audience correctly", paras: [
        "If a video is made for children, YouTube requires you to mark it as made for kids, which changes features such as comments and personalised ads. Vydora's publish screen includes this setting.",
      ]},
      { heading: "Check facts and keep a human in charge", paras: [
        "AI can state wrong facts confidently. Read every script, check important claims against reliable sources and correct mistakes before publishing. Automated tools such as Autopilot save time, but they never upload to your channel unless you give permission.",
      ]},
    ],
    related: { label: "Start a faceless channel", to: "/faceless-youtube-channel" },
    sources: [
      { label: "YouTube Help: Disclosing the use of altered or synthetic content", url: "https://support.google.com/youtube/answer/14328491" },
      { label: "YouTube Help: YouTube channel monetisation policies", url: "https://support.google.com/youtube/answer/1311392" },
      { label: "YouTube Help: Fair use on YouTube", url: "https://support.google.com/youtube/answer/9783148" },
      { label: "YouTube Help: Determining if your content is made for kids", url: "https://support.google.com/youtube/answer/9528076" },
    ],
  },
  {
    slug: "how-to-start-a-faceless-youtube-channel", readMins: 7,
    title: "How to Start a Faceless YouTube Channel (Step by Step, 2026) – Vydora",
    description: "A step-by-step plan for starting a faceless YouTube channel: pick a niche, write scripts, add an AI voiceover and visuals, and publish consistently.",
    h1: "How to start a faceless YouTube channel, step by step",
    intro: "A faceless channel is one where you never appear on camera. Narration, visuals and captions carry the video instead. Here is a simple plan to go from no channel to your first few videos.",
    sections: [
      { heading: "Step 1: Pick a niche you can make 50 videos about", paras: [
        "Choose a topic people search for that works well with narration, such as history, science, mysteries or explainers. If you can't list 20 video ideas quickly, try another niche.",
      ]},
      { heading: "Step 2: Set up your channel", paras: [
        "Create a YouTube channel with a clear name, a simple logo and a banner that says what viewers will get. Write a short channel description that uses the words your viewers would search for.",
      ]},
      { heading: "Step 3: Write a script with a strong hook", paras: [
        "Open with a surprising fact or a question, skip long greetings, and keep one main idea per video. In Vydora you type your idea or pick a template and the script is written for you, then you edit any scene.",
      ]},
      { heading: "Step 4: Add a voiceover and visuals", paras: [
        "Pick a narrator voice and a tone that suits your niche. Each scene gets its own image, stock clip or animation, plus captions and background music.",
      ]},
      { heading: "Step 5: Publish on a schedule", paras: [
        "Consistency beats volume. Start with one or two videos a week, write a clear title, description and tags, and use a bold thumbnail image. Turn your best moments into Shorts to reach new viewers.",
      ], list: [
        "Check which videos people watch longest in YouTube Analytics.",
        "Make more videos like your best performers.",
        "Keep every video original so it stays eligible for monetisation.",
      ]},
    ],
    related: { label: "Start a faceless channel", to: "/faceless-youtube-channel" },
  },
  {
    slug: "ai-video-generator-for-youtube", readMins: 5,
    title: "How to Make YouTube Videos with an AI Video Generator – Vydora",
    description: "What an AI video generator for YouTube does, what to look for, and how to go from an idea to a finished narrated YouTube video in minutes.",
    h1: "How to make YouTube videos with an AI video generator",
    intro: "An AI video generator turns an idea or a piece of text into a finished video: script, voiceover, visuals, captions and music. Here is what to look for and how to get good results.",
    sections: [
      { heading: "What to look for", paras: ["Not every AI video tool is built for YouTube. The useful ones give you:"], list: [
        "A full script you can edit scene by scene.",
        "Natural narrator voices with tone and speed controls.",
        "Visuals for every scene, plus stock footage options.",
        "Both 16:9 videos and 9:16 Shorts.",
        "Downloads in 1080p without a watermark.",
      ]},
      { heading: "From idea to video", paras: [
        "Start with a specific idea, such as \"why octopuses are so smart\", rather than a broad topic. Choose a tone, a visual style and a length, then generate. Review every scene, rewrite anything that doesn't sound like you, and swap visuals you don't like.",
      ]},
      { heading: "Getting results that viewers watch", paras: [
        "Hook viewers in the first few Seconds, keep scenes short and check your facts. Switch on real facts mode when your video covers real events so the script is backed by sources you can check.",
      ]},
      { heading: "What it costs", paras: [
        "With Vydora you can top up from £5 with no subscription, or choose a monthly plan. Downloads are always free.",
      ]},
    ],
    related: { label: "Try text to video", to: "/text-to-video" },
  },
];
