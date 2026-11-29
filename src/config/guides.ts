/**
 * Shared content model for the /guides/* editorial guides.
 *
 * These are the long-form guides the traffic push adds (Nov 2026): one per
 * topic, each with a genuinely different angle from the existing /transcribe-*
 * and /text-to-speech-for-* pages. The renderer is shared
 * (`@/components/guides/GuidePage`) so layout and structured data stay
 * consistent, but every word of copy comes from the entry's own data below.
 *
 * Facts in this file come from the code, not memory: TTS is 2,000 characters
 * per job at 30 generations an hour; transcription is 100 MB and 10 minutes
 * per file at 15 an hour, English-only, with TXT/SRT/VTT/JSON export and a
 * 60-minute retention window; the catalogue is 129 voices (41 Kokoro +
 * 88 Edge) across 7 languages, and Bengali exists only on Edge.
 */

export interface GuideStep {
  title: string;
  body: string;
}

export interface GuideSection {
  id: string;
  heading: string;
  /** Paragraphs of body copy. Inline links use [label](/path) syntax. */
  paragraphs: string[];
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideComparisonRow {
  feature: string;
  kokoro: string;
  edge: string;
}

export interface GuideContent {
  slug: string;
  /** Short label used in the breadcrumb. */
  label: string;
  /** Full h1, printed verbatim by the renderer. */
  h1: string;
  title: string;
  description: string;
  /** One or two sentences under the h1. */
  lede: string;
  howToName: string;
  howToDescription: string;
  /** Breadcrumb parent: the tool section this guide belongs to. */
  breadcrumbParent: { name: string; href: string };
  steps: GuideStep[];
  sections: GuideSection[];
  /** Side-by-side table; only the Kokoro vs Edge guide carries one. */
  comparison?: { caption: string; rows: GuideComparisonRow[] };
  faqs: GuideFaq[];
  /** Page this guide is most useful next to, shown as the closing CTA. */
  ctaHref: string;
  ctaLabel: string;
  /** One-way pointer to a related page; rendered after the CTA. */
  related?: { before: string; href: string; linkLabel: string; after: string };
}

export const GUIDES: GuideContent[] = [
  /* ─────────────────── bengali voiceover for youtube ─────────────────── */
  {
    slug: 'guides/bengali-voiceover-for-youtube',
    label: 'Bengali Voiceover for YouTube',
    h1: 'Bengali Voiceover for YouTube, in Your Browser',
    title: 'Bengali Voiceover for YouTube: Free Bangla TTS | Konthora',
    description:
      'Make a Bangla voiceover for YouTube with Konthora — free Bengali voices, MP3 or WAV download, 2,000 characters per job, no account.',
    lede:
      'A Bangla voiceover used to mean hiring a voice artist or recording yourself. Konthora’s four Bengali voices read a script in natural Bangladeshi and Indian Bengali, straight from the browser — paste the text, pick a voice, download the audio and drop it into your edit.',
    howToName: 'How to make a Bengali voiceover for a YouTube video',
    howToDescription:
      'A five-step path from a Bangla script to a finished voiceover file, including how to split long scripts and what to do when the Bengali voices are missing from the picker.',
    breadcrumbParent: { name: 'Text to Speech', href: '/text-to-speech' },
    steps: [
      {
        title: 'Pick a Bengali voice',
        body: 'Nabanita (female) and Pradeep (male) speak Bangladeshi Bengali; Bashkar (male) and Tanishaa (female) speak Indian Bengali. Listen to each preview in the [Bengali workspace](/text-to-speech/bengali) before you commit to one — the voice carries the whole video, so spend a minute here.',
      },
      {
        title: 'Write the script in Bengali script',
        body: 'Paste the text in Bengali script, in the order it will be spoken. Short sentences read better than long ones, and a script written the way people actually speak needs far less fixing afterwards than a script copied from an article.',
      },
      {
        title: 'Split the script into 2,000-character jobs',
        body: 'One job holds up to 2,000 characters. A five-minute voiceover is several jobs: split at sentence ends, generate each part, and join the MP3s in your editor. Keep the same voice and speed for every part so the joins disappear.',
      },
      {
        title: 'Set the speed and generate',
        body: 'Speed runs from 0.75× to 1.25×. Narration usually sits at 1.0×; a slower pace suits explainers, a faster one suits short-form clips. Generate, listen to the whole part, and regenerate only the parts that sound wrong.',
      },
      {
        title: 'Download the audio and cut it into the video',
        body: 'Export MP3 for YouTube or WAV if you mix in a DAW. Download each part before the job expires — the workspace shows a countdown — and keep the files until the video is published.',
      },
    ],
    sections: [
      {
        id: 'which-bengali-voice',
        heading: 'Which Bengali voice fits your video',
        paragraphs: [
          'Four Bengali voices ship with Konthora, and they are not interchangeable. Nabanita is the female Bangladeshi voice most creators reach for first, and Pradeep is its male counterpart — both read Bangladeshi Bengali the way it is spoken in Dhaka. Bashkar and Tanishaa cover Indian Bengali, which matters if your audience is in West Bengal rather than Bangladesh.',
          'The difference is audible in the vowels and in the rhythm of a sentence, and your viewers will notice it even if they cannot name it. A channel aimed at a Bangladeshi audience sounds wrong with the wrong side of the border, in the same way a British narrator sounds wrong on a video about Texas. Pick the voice that matches the audience, not the one you happen to like most.',
          'All four voices are Microsoft neural voices, served through the Edge engine — which is why they sit together in the [Bengali workspace](/text-to-speech/bengali) rather than scattered through the main voice list. Listen to the preview of each before you generate a full script; a minute of listening saves a regeneration later.',
        ],
      },
      {
        id: 'writing-bangla-scripts',
        heading: 'Writing a script that sounds natural in Bangla',
        paragraphs: [
          'A script written for the ear is not the same as a script written for the eye. Long sentences with three commas in them read fine on a page and fall apart when spoken, because the voice has to decide where to breathe and usually guesses wrong. Keep sentences short, put one idea in each, and read the script aloud yourself before you paste it in — anything that trips you will trip the voice too.',
          'Numbers, dates and English loanwords deserve a second look. A year written as 2026, a price in taka, or an English brand name inside a Bangla sentence can all come out differently from what you expect, and the only reliable fix is to hear it once and rewrite the line. The 2,000-character limit actually helps here: it forces you to work in short parts, and a short part is easy to regenerate when one line sounds wrong.',
          'Split at sentence boundaries, never in the middle of a sentence. A part that ends mid-sentence produces a voiceover that rushes the join, and no amount of editing in the video timeline fixes a breath in the wrong place. Number your parts as you go — part 1, part 2 — so a five-minute voiceover goes back together in the right order.',
        ],
      },
      {
        id: 'bangla-sample-script',
        heading: 'A Bangla script to try first',
        paragraphs: [
          'Before you write your own script, hear what a finished one sounds like. Paste this opening into the [Bengali workspace](/text-to-speech/bengali), generate it with Nabanita at 1.0×, and listen to the whole part before you touch a setting — it shows what short sentences and a conversational opening do for a voiceover.',
          'আজকের ভিডিওতে আমরা জানব, ঘরে বসে কীভাবে বাংলায় ভয়েসওভার বানানো যায়। কোনো মাইক লাগবে না, কোনো স্টুডিও লাগবে না — শুধু আপনার স্ক্রিপ্টটা লাগবে। চলুন, শুরু করা যাক।',
          'If a line sounds rushed, split it in two rather than slowing the whole part down. The voice breathes at sentence ends, so shorter sentences are the speed control that actually works.',
        ],
      },
      {
        id: 'when-bengali-voices-disappear',
        heading: 'When the Bengali voices disappear from the picker',
        paragraphs: [
          'Bengali is the one language on Konthora with no Kokoro voice at all. All four Bangla voices come from the Edge engine, which means they are served only while Microsoft’s endpoint is reachable from the server. If that connection drops, the Bengali voices disappear from the picker entirely — there is no fallback voice to switch to.',
          'This is usually transient. The connection is checked every few minutes, and the voices come back on their own when it recovers. If you open the workspace and find no Bengali voices, wait a few minutes and reload rather than rebuilding your script in another language — the voices are almost always back before you have finished your tea.',
          'Plan around it for anything time-sensitive. Generate the voiceover the day before the video goes out, not an hour before, and keep the downloaded MP3s even after the video is published. A finished voiceover file never disappears; a voice that is missing from the picker is only a delay.',
        ],
      },
      {
        id: 'from-voiceover-to-video',
        heading: 'From voiceover to published video',
        paragraphs: [
          'The audio you download is an ordinary MP3 or WAV file, and it drops into any editor — CapCut, Premiere, DaVinci Resolve — as a normal clip. MP3 is the practical choice for YouTube: small files, no quality problem at spoken-word bitrates. WAV is worth it only if you are mixing the voiceover with music and effects in a DAW and want the cleanest source.',
          'Line the voiceover up against the visuals, not the other way round. A voiceover recorded in parts has natural pauses between the parts, and those pauses are where a cut or a B-roll shot belongs. If a section runs long against the picture, trim the script and regenerate that one part rather than speeding the whole voiceover up — a uniform speed change sounds rushed, a rewritten line does not.',
          'Mind the limits while you work. Each job is capped at 2,000 characters and the account-free limit is 30 generations an hour, so a long video is several jobs spread over a short session rather than one click. Download every part before its job expires — the workspace shows a countdown — because an expired job means regenerating the audio.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Which Bengali voices does Konthora have?',
        answer:
          'Four: Nabanita (female, Bangladesh), Pradeep (male, Bangladesh), Bashkar (male, India) and Tanishaa (female, India). All four are Microsoft neural voices served through the Edge engine, and you can preview each one in the Bengali workspace before generating.',
      },
      {
        question: 'Can I use the voiceover in a YouTube video?',
        answer:
          'Yes. That is what the voiceover is for: generate the audio, download the MP3 or WAV, and use it in your edit like any other voiceover track. There is no account and no watermark on the audio.',
      },
      {
        question: 'Why are the Bengali voices missing from the picker?',
        answer:
          'Bengali has no Kokoro voice, so all four Bangla voices depend on the Edge engine being reachable. If Microsoft’s endpoint is temporarily unreachable, the voices disappear from the picker until the connection recovers — usually within minutes. Wait and reload rather than switching languages.',
      },
      {
        question: 'How long can one voiceover job be?',
        answer:
          '2,000 characters per job, at 30 generations an hour. A typical five-minute Bangla narration needs several jobs: split the script at sentence ends, keep the same voice and speed for every part, and join the MP3s in your editor.',
      },
    ],
    ctaHref: '/text-to-speech',
    ctaLabel: 'Open the text-to-speech studio',
    related: {
      before: 'Still choosing between the two engines behind the voices? ',
      href: '/guides/kokoro-vs-edge',
      linkLabel: 'Kokoro vs Edge explains the difference',
      after: ' — including why Bengali only exists on one of them.',
    },
  },

  /* ─────────────────────────── kokoro vs edge ─────────────────────────── */
  {
    slug: 'guides/kokoro-vs-edge',
    label: 'Kokoro vs Edge',
    h1: 'Kokoro vs Edge: Which Voice Engine Should You Pick?',
    title: 'Kokoro vs Edge: Which Voice Engine to Use | Konthora',
    description:
      'Konthora has 129 voices from two engines: 41 Kokoro and 88 Edge. Compare availability, languages and limits — and how to choose.',
    lede:
      'Konthora’s 129 voices come from one of two engines: Kokoro, the open model that runs on Konthora’s own server, or Edge, Microsoft’s neural voices served while their endpoint is reachable. They sound similar, they cost the same — free — and they share the same limits. What differs is which languages they cover and whether they are there when you need them.',
    howToName: 'How to choose between Kokoro and Edge voices',
    howToDescription:
      'A five-step choice between the two voice engines behind Konthora, with a side-by-side comparison of voices, languages, availability and limits.',
    breadcrumbParent: { name: 'Text to Speech', href: '/text-to-speech' },
    steps: [
      {
        title: 'Need Bengali? The choice is made',
        body: 'Bengali exists only on Edge — all four Bangla voices, and no Kokoro voice at all. If your script is in Bangla, pick an Edge voice and skip the rest of this guide.',
      },
      {
        title: 'Need it to work right now, every time? Pick Kokoro',
        body: 'Kokoro runs on Konthora’s own server, so its 41 voices are there whenever the site is up. Edge depends on Microsoft’s endpoint being reachable, and it drops out for minutes at a time.',
      },
      {
        title: 'Need the widest choice of accents? Pick Edge',
        body: 'Edge carries 88 voices, including 45 Spanish voices and 17 English ones. If you want a specific accent — a particular Spanish voice, a British male — Edge is where the variety lives.',
      },
      {
        title: 'Listen to both previews before you commit',
        body: 'Every voice has a Listen button in the picker. Generate nothing until you have heard the two candidates read the same sentence — the difference between two good voices is a matter of taste, and taste needs ears.',
      },
      {
        title: 'Generate, and switch engines without guilt',
        body: 'Both engines share the same limits — 2,000 characters per job, 30 generations an hour — so switching costs nothing. If an Edge voice drops out mid-session, regenerate the part with Kokoro and keep going.',
      },
    ],
    comparison: {
      caption: 'Konthora’s two voice engines, side by side',
      rows: [
        { feature: 'Voices', kokoro: '41', edge: '88' },
        {
          feature: 'Languages',
          kokoro: '6 — English, Spanish, French, Hindi, Italian, Portuguese',
          edge: '7 — the same six, plus Bengali',
        },
        {
          feature: 'Default engine',
          kokoro: 'Yes — Kokoro is the default',
          edge: 'No — Edge is the second engine',
        },
        {
          feature: 'Availability',
          kokoro: 'Always, whenever the site is up',
          edge: 'Only while Microsoft’s endpoint is reachable; voices vanish from the picker when it drops',
        },
        {
          feature: 'Bengali voices',
          kokoro: 'None',
          edge: 'All 4 — Nabanita, Pradeep, Bashkar, Tanishaa',
        },
        { feature: 'Spanish voices', kokoro: '3', edge: '45' },
        { feature: 'Characters per job', kokoro: '2,000', edge: '2,000' },
        { feature: 'Generations per hour', kokoro: '30', edge: '30 — one shared limit' },
        { feature: 'Cost', kokoro: 'Free', edge: 'Free' },
      ],
    },
    sections: [
      {
        id: 'what-the-engines-are',
        heading: 'What the two engines actually are',
        paragraphs: [
          'The [Kokoro model](/entity/kokoro) is an open-weight neural text-to-speech model — Kokoro-82M — that runs on Konthora’s own server. When you pick a Kokoro voice, the audio is synthesised right there, with no third party involved. That is why Kokoro is the default engine: it is the part of the product Konthora controls outright.',
          'Edge is the other side of the same coin: Microsoft’s neural voices, the same family that reads text aloud in the Edge browser. Konthora serves 88 of them as a second engine while Microsoft’s endpoint is reachable. They are not hosted by Konthora, which is the single most important fact about them — everything else in this guide follows from it.',
          'Both engines produce the same kind of audio — natural-sounding neural speech, downloadable as MP3 or WAV — and both are free with no account. Together, the two engines are Konthora’s [129 voices](/voices): 41 from Kokoro, 88 from Edge. The choice between them is not about quality in the abstract. It is about which languages you need and how much you care about the voices being there at the exact minute you open the workspace.',
        ],
      },
      {
        id: 'where-edge-wins',
        heading: 'Where Edge wins',
        paragraphs: [
          'Edge wins on coverage, and it is not close. Eighty-eight voices against forty-one, and the gap is concentrated exactly where variety matters: 45 Spanish voices against Kokoro’s 3, 13 French voices against 1, and all four Bengali voices against none. If you need a specific accent rather than just a voice, Edge is where the choice lives.',
          'Bengali is the clearest case. There is no Kokoro voice for Bangla at all, so a Bengali script has exactly one option: an Edge voice. The same logic applies, less absolutely, to Spanish — with 45 voices to choose from, the odds of finding one that fits a character or a channel are far better than with three.',
          'Edge voices are also the voices millions of people already hear in the Edge browser’s read-aloud feature — familiar, production-grade voices rather than research demos. For a script that will be heard for ten minutes at a stretch, that familiarity is worth something.',
        ],
      },
      {
        id: 'where-kokoro-wins',
        heading: 'Where Kokoro wins',
        paragraphs: [
          'Kokoro wins on reliability. It runs on Konthora’s own server, so its 41 voices are available whenever the site is up. There is no second service to reach, no endpoint that can go quiet, no picker that suddenly loses a language. If you open the workspace at 2am to finish a video, Kokoro is there.',
          'Kokoro also wins on English. Twenty-eight of its 41 voices are English — American and British, female and male — which makes it the deeper bench for the language most creators actually use. Edge’s 17 English voices are good, but if your script is in English and you want the widest choice in that one language, Kokoro has more to offer.',
          'And Kokoro is the default engine, which is why its voice list is the stable one: the 41 Kokoro voices are the catalogue the product is built around, and a voice you used last month will still be there next month. Edge is a second engine — valuable, but a guest in the product rather than the foundation.',
        ],
      },
      {
        id: 'when-edge-drops',
        heading: 'What happens when Edge drops',
        paragraphs: [
          'Every so often, an Edge voice fails mid-synthesis or vanishes from the picker. This is the known failure mode of a second engine that depends on a remote endpoint: the connection from the server to Microsoft drops, a synthesis times out, or the voice list comes back empty for a few minutes. The voices are not deleted — they are unreachable, and they come back when the connection recovers.',
          'The practical effect is small if you know it is coming. A failed job costs one of your 30 hourly generations, so do not hammer the generate button — wait a minute and retry, or switch the part to a Kokoro voice and keep going. Dialogue jobs retry automatically, and a part that fails can be regenerated on its own.',
          'The one case where it genuinely bites is Bengali, because there is no Kokoro fallback. If you are working on a Bangla voiceover and the Edge voices disappear from the [Bengali workspace](/text-to-speech/bengali), the only move is to wait. Generate Bangla voiceovers a day ahead of the deadline, not an hour ahead, and keep the downloaded files.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Do Kokoro and Edge share the same limits?',
        answer:
          'Yes. Both engines allow 2,000 characters per job and 30 generations an hour, from one shared limit. Switching engines does not reset the limit, and a dialogue with mixed voices counts once against it.',
      },
      {
        question: 'Can I mix Kokoro and Edge voices in one dialogue?',
        answer:
          'Yes. A dialogue job takes 2 to 8 segments, up to 2,000 characters in total, and each segment can use a different voice from either engine. The parts are joined into one audio file, and the whole dialogue counts once against the hourly limit.',
      },
      {
        question: 'Which engine sounds more natural?',
        answer:
          'Both are neural voices, and the honest answer is that it depends on the voice and the script, not the engine. Listen to the previews of the two candidates reading the same sentence — that thirty-second test tells you more than any comparison table.',
      },
      {
        question: 'Why do Edge voices sometimes disappear from the picker?',
        answer:
          'Edge voices are served only while Microsoft’s endpoint is reachable from Konthora’s server. When the connection drops, the affected voices vanish from the picker until it recovers — usually within minutes. Kokoro voices are unaffected because they run on Konthora’s own server.',
      },
    ],
    ctaHref: '/text-to-speech',
    ctaLabel: 'Open the text-to-speech studio',
    related: {
      before: 'Working in Bangla? The Bengali guide shows ',
      href: '/guides/bengali-voiceover-for-youtube',
      linkLabel: 'how to make a Bengali voiceover for YouTube',
      after: ' with the four Edge voices.',
    },
  },

  /* ───────────────────── podcast transcription ───────────────────── */
  {
    slug: 'guides/podcast-transcription',
    label: 'Podcast Transcription',
    h1: 'Turn a Podcast Episode into Show Notes, Chapters and Captions',
    title: 'Podcast Transcription: Show Notes & Chapters | Konthora',
    description:
      'Turn a podcast episode into searchable show notes, chapters and captions — split long episodes into 10-minute parts, export TXT, SRT, VTT or JSON.',
    lede:
      'A finished episode is worth more than its audio. The same recording can become searchable show notes, chapter markers, captioned clips and a week of social posts — but only if you can read it. This guide covers the whole path from a finished episode file to published show notes, including the one limit every podcaster hits: ten minutes per file.',
    howToName: 'How to turn a podcast episode into show notes and captions',
    howToDescription:
      'A five-step path from a finished episode file to published show notes, chapter markers and captions, including how to split a 45-minute episode into 10-minute parts.',
    breadcrumbParent: { name: 'Speech to Text', href: '/speech-to-text' },
    steps: [
      {
        title: 'Split the episode into 10-minute parts at topic changes',
        body: 'A 45-minute episode becomes five parts. Split where the topic changes — a new segment, a sponsor read, the start of the interview — rather than on the clock, and overlap each join by a second or two so no sentence is lost at the seam.',
      },
      {
        title: 'Upload the first part',
        body: 'Drop the file into the [transcription workspace](/audio-to-text). MP3, WAV, M4A and AAC work, and an MP4 uploads directly — the audio track is extracted for you. No account is needed.',
      },
      {
        title: 'Pick sentence timestamps for show notes, word for captions',
        body: 'Sentence mode gives each line a start and end time, which is what show notes and chapter markers need. Choose word mode only for the parts that will become captioned video, where exact alignment matters.',
      },
      {
        title: 'Transcribe each part in order and assemble',
        body: 'Processing takes roughly the length of the audio. Work through the parts in order and keep them labelled — part 1, part 2 — so the transcript reads as one episode when you put it back together.',
      },
      {
        title: 'Publish the notes, chapters and captions',
        body: 'TXT for the show notes page, SRT or VTT for captioned video, JSON if you are building chapter markers in code. Export each part before the 60-minute retention window closes.',
      },
    ],
    sections: [
      {
        id: 'why-show-notes',
        heading: 'Why show notes beat a bare audio file',
        paragraphs: [
          'Nobody re-listens to a 45-minute episode to find one sentence. Show notes turn that problem into a reading problem: a listener can skim the text, find the moment they care about, and jump straight to it. That is the whole job of a transcript — not to replace the audio, but to make the audio findable.',
          'Search is the second reason. A transcript on your own site is text Google can index, which means an episode can rank for the words actually spoken in it — not just the title and description you wrote. A listener searching for a phrase from the episode finds your page, not a competitor’s.',
          'The third reason is reuse. One interview contains enough quotable material for a newsletter, a handful of clips and a written summary, and writing that by hand means listening to the tape three more times. A transcript hands you the raw material; the editing is the easy part.',
        ],
      },
      {
        id: 'splitting-a-45-minute-episode',
        heading: 'Splitting a 45-minute episode: a worked example',
        paragraphs: [
          'The limit is hard, not advisory: 10 minutes and 100 MB per file. A 45-minute episode at a normal bitrate is five files, and a two-hour episode is twelve — a long episode never goes through whole, and no setting raises the ceiling. Split first, transcribe second.',
          'Take a 45-minute interview as the example. The natural splits are usually obvious: the introduction (0–8 minutes), the first topic (8–18), the sponsor read and second topic (18–28), the listener questions (28–38), and the close (38–45). Five parts, each ten minutes or under, each with a title you can use as a chapter heading later.',
          'Overlap each join by a second or two. The model occasionally drops the first few words of a file, so a small overlap means a sentence spanning a boundary survives in at least one part. Label every part as you go — an untitled set of five files is genuinely hard to reassemble a week later, and that is exactly when the show notes are being written.',
        ],
      },
      {
        id: 'chapters-from-timestamps',
        heading: 'Chapters from timestamps',
        paragraphs: [
          'Chapter markers are timestamps with titles, and a transcript with sentence timestamps is already most of the way there. Each sentence carries a start time, so the moment a topic changes in the text is the moment the chapter starts in the audio. Read the transcript, note the times where the subject turns, and you have a chapter list.',
          'Sentence mode is the right granularity for this. Word mode gives tighter timings but a far denser file, and chapters are about topics, not words. Paragraph mode is the alternative when you want the transcript to read like notes rather than dialogue — group by topic first, then take the timestamp of the first sentence in each group.',
          'If you build chapter markers in code — a custom player, a JSON feed — export JSON. It carries the per-word timing, which is more than chapters need, but it is the only format that gives you the timings in a form a script can read without parsing text.',
        ],
      },
      {
        id: 'captions-and-clips',
        heading: 'Captions and clips from the same transcript',
        paragraphs: [
          'The same transcript that feeds the show notes also feeds captioned video. Export SRT for YouTube and most platforms, VTT for HTML5 players, and upload the file alongside the episode — the captions are the transcript, with timings, and the timing you intended is the timing that ships.',
          'Clips work the same way. A quotable line in the transcript has a timestamp attached, so finding the thirty seconds to cut is a search, not a scrub through the timeline. Pull the quote, note the start and end times, and cut the clip from the original recording — the transcript tells you where to cut, the audio tells you whether the cut sounds right.',
          'Two things the transcript will not do. It will not tell you who said what — there are no speaker labels, so for a two-host show you will match lines back to the audio yourself, and word-level timestamps make that easier. And it will not fix bad audio: overlapping speech and music beds are where most errors appear, so trim the intro music before upload rather than cleaning it up afterwards.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can Konthora transcribe a full 60-minute episode in one go?',
        answer:
          'No. Media is capped at 10 minutes and 100 MB per file, so a 60-minute episode needs six parts. Split at topic changes, overlap each join by a second so no sentence is lost, and export the parts in order.',
      },
      {
        question: 'What audio and video formats can I upload?',
        answer:
          'MP3, WAV, M4A and AAC for audio; MP4, WebM and MOV for video, with the audio track extracted automatically. The limit is 100 MB and 10 minutes per file, whichever comes first.',
      },
      {
        question: 'How long does transcription take?',
        answer:
          'Processing runs on a CPU worker and takes roughly the length of the audio. A ten-minute part takes around ten minutes; work through the parts in order while the next one runs.',
      },
      {
        question: 'What happens if I forget to export?',
        answer:
          'Uploads and results are held for 60 minutes and then deleted. Export each part as soon as it is ready — TXT for show notes, SRT or VTT for captions, JSON for chapter tooling — because a finished transcript that expires while you are writing the show notes is an afternoon you will not get back.',
      },
    ],
    ctaHref: '/audio-to-text',
    ctaLabel: 'Open the transcription tool',
    related: {
      before: 'For the mechanics — splitting, timestamp modes and two-host audio in depth — see ',
      href: '/transcribe-podcast',
      linkLabel: 'how to transcribe a podcast episode',
      after: '.',
    },
  },
];

export function getGuide(slug: string): GuideContent | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

