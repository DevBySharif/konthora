import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { constructMetadata } from '@/lib/metadata';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { FAQ, FAQItem } from '@/components/ui/FAQ';
import { JsonLd } from '@/components/JsonLd';
import { siteConfig } from '@/config/site';
import { getAllVoices, getVoiceUrl } from '@/config/voices';
import { getVoicePreviewSource } from '@/lib/voicePreview';
import { API_BASE_URL } from '@/lib/api';
import { VoiceCardPreview } from '@/components/tools/VoiceCardPreview';
import { VoiceFavoriteButton } from '@/components/tools/VoiceFavoriteButton';
import {
  Globe2,
  Gauge,
  AudioLines,
} from 'lucide-react';

/* ─────────────────────────────────────────────
   Metadata
───────────────────────────────────────────── */
export const metadata: Metadata = constructMetadata({
  title: '129 AI Voice Profiles | Kokoro & Edge Voices',
  description:
    'Browse 129 neural AI voices across American, British, Hindi, Spanish, French, Italian, Portuguese, and Bengali accents. Compare specs and pick your voice.',
  path: '/voices',
});

/* ─────────────────────────────────────────────
   Page component
───────────────────────────────────────────── */
export default function VoicesPage() {
  const pageUrl = `${siteConfig.url}/voices`;

  /* ── Voice Data ── */
  const allVoices = getAllVoices();

  /* ── Schema: BreadcrumbList ── */
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.url },
      { '@type': 'ListItem', position: 2, name: 'AI Voices', item: pageUrl },
    ],
  };

  /* ── Schema: ItemList (Voice Catalogue) ── */
  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Konthora Voice Catalogue',
    description: `${allVoices.length} neural AI voices across English, Hindi, Spanish, French, Italian, Portuguese, and Bengali accents.`,
    numberOfItems: allVoices.length,
    itemListElement: allVoices.map((voice, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${siteConfig.url}${getVoiceUrl(voice.slug)}`,
      name: voice.shortName,
      description: `${voice.gender === 'female' ? 'Female' : 'Male'} ${voice.language.replace('-', ' ')} voice`,
    })),
  };

  /* ── Schema: FAQPage ── */

  const americanVoices = allVoices
    .filter((v) => v.language === 'en-US')
    .map((v) => ({
      id: v.id,
      name: v.shortName,
      accent: v.accent,
      gender: v.gender === 'female' ? 'Female' : 'Male',
      href: getVoiceUrl(v.slug),
    }));

  const britishVoices = allVoices
    .filter((v) => v.language === 'en-GB')
    .map((v) => ({
      id: v.id,
      name: v.shortName,
      accent: v.accent,
      gender: v.gender === 'female' ? 'Female' : 'Male',
      href: getVoiceUrl(v.slug),
    }));

  const multilingualVoices = allVoices.filter(v => !['en-US', 'en-GB'].includes(v.language));

  /* ── Voices by language (totals verified against the live API, 2026-11-15).
     Every total is one number per language with the Kokoro/Edge split as the
     subtitle. The representative is a real Edge voiceId confirmed present in
     GET /api/v1/tts/voices — note Giuseppe and Thalita are the
     *MultilingualNeural variants, not the plain *Neural names. ── */
  const languageGroups: {
    language: string;
    total: number;
    kokoro: number;
    edge: number;
    examples: string[];
    href: string;
    representative: { id: string; name: string; gender: string; accent: string };
  }[] = [
    {
      language: 'English', total: 45, kokoro: 28, edge: 17,
      examples: ['Andrew', 'Ava', 'Emma', 'Brian', 'Aria'], href: '/text-to-speech',
      representative: { id: 'en-US-AndrewNeural', name: 'Andrew', gender: 'male', accent: 'English (United States)' },
    },
    {
      language: 'Spanish', total: 48, kokoro: 3, edge: 45,
      examples: ['Alvaro', 'Elvira', 'Jorge', 'Dalia', 'Alonso'], href: '/text-to-speech/spanish',
      representative: { id: 'es-ES-AlvaroNeural', name: 'Alvaro', gender: 'male', accent: 'Spanish (Spain)' },
    },
    {
      language: 'French', total: 14, kokoro: 1, edge: 13,
      examples: ['Denise', 'Henri', 'Eloise', 'Vivienne', 'Remy'], href: '/text-to-speech/french',
      representative: { id: 'fr-FR-DeniseNeural', name: 'Denise', gender: 'female', accent: 'French (France)' },
    },
    {
      language: 'Hindi', total: 6, kokoro: 4, edge: 2,
      examples: ['Madhur', 'Swara'], href: '/text-to-speech/hindi',
      representative: { id: 'hi-IN-MadhurNeural', name: 'Madhur', gender: 'male', accent: 'Hindi (India)' },
    },
    {
      language: 'Italian', total: 6, kokoro: 2, edge: 4,
      examples: ['Giuseppe', 'Diego', 'Elsa', 'Isabella'], href: '/text-to-speech/italian',
      representative: { id: 'it-IT-GiuseppeMultilingualNeural', name: 'Giuseppe', gender: 'male', accent: 'Italian (Italy)' },
    },
    {
      language: 'Portuguese', total: 6, kokoro: 3, edge: 3,
      examples: ['Thalita', 'Antonio', 'Francisca'], href: '/text-to-speech/portuguese',
      representative: { id: 'pt-BR-ThalitaMultilingualNeural', name: 'Thalita', gender: 'female', accent: 'Portuguese (Brazil)' },
    },
    {
      language: 'Bengali', total: 4, kokoro: 0, edge: 4,
      examples: ['Nabanita', 'Pradeep', 'Bashkar', 'Tanishaa'], href: '/text-to-speech/bengali',
      representative: { id: 'bn-BD-NabanitaNeural', name: 'Nabanita', gender: 'female', accent: 'Bangla (Bangladesh)' },
    },
  ];

  /* ── Schema: FAQPage ── */
  const faqs: FAQItem[] = [
    {
      question: "How many voices are available in Konthora?",
      answer: "Konthora currently exposes 129 voices: 45 English (28 Kokoro and 17 Edge), 48 Spanish, 14 French, 6 Hindi, 6 Italian, 6 Portuguese, and 4 Bengali.",
    },
    {
      question: "Are these the only voices available in AI?",
      answer: "No. These are strictly the voices natively supported and exposed by Konthora's current speech workspace. The wider AI industry offers thousands of voices across many languages.",
    },
    {
      question: "Does Konthora support voice cloning?",
      answer: "No. Konthora focuses on high-quality preset voices and does not offer custom voice cloning features.",
    },
    {
      question: "Do I need to pay to use these voices?",
      answer: "No, the voices are available to use for free in your browser without creating an account.",
    },
  ];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <>
      <JsonLd schema={breadcrumbSchema} />
      <JsonLd schema={itemListSchema} />
      <JsonLd schema={faqSchema} />

      {/* ── HERO / INTRO ── */}
      <section
        aria-labelledby="pillar-h1"
        className="relative overflow-hidden bg-radial-faint py-16 md:py-24 border-b border-border/40"
      >
        <div
          aria-hidden="true"
          className="orb w-[520px] h-[520px] -top-64 -right-32 bg-primary/10 dark:bg-primary/5"
        />
        <div
          aria-hidden="true"
          className="orb w-[320px] h-[320px] bottom-0 left-0 bg-primary-soft/10"
        />

        <Container className="relative z-10 max-w-4xl">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-2 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-foreground transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-border">
                /
              </li>
              <li>
                <span className="text-foreground font-medium">Voices</span>
              </li>
            </ol>
          </nav>

          {/* Eyebrow */}
          <p className="inline-block mb-4 rounded-full border border-primary/25 bg-primary/8 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-primary">
            Knowledge Center
          </p>

          {/* H1 */}
          <h1
            id="pillar-h1"
            className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground leading-tight"
          >
            AI Text-to-Speech Voices{' '}
            <span className="text-gradient">Available in Konthora</span>
          </h1>

          {/* Search promise */}
          <p className="mt-6 text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl">
            Konthora provides a curated catalogue of 129 voices for generating natural speech — 45 English, 48 Spanish, 14 French, 6 Hindi, 6 Italian, 6 Portuguese, and 4 Bengali.
            Learn about the available accents, preview the voices, and discover how to choose the right one for your content.
          </p>

        </Container>
      </section>

      {/* ── ARTICLE BODY ── */}
      <article aria-label="Voices reference" className="border-b border-border/40">
        <Container className="max-w-4xl py-14 md:py-20">
          <div className="space-y-16">

            {/* ── H2: What Are AI Text-to-Speech Voices? ── */}
            <section aria-labelledby="what-are-voices">
              <h2
                id="what-are-voices"
                className="text-2xl sm:text-3xl font-bold text-foreground mb-5"
              >
                What Are AI Text-to-Speech Voices?
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  AI text-to-speech voices are digital profiles built to convert written text into spoken audio. 
                  Rather than stringing together individually recorded words, neural voices understand phonetics, 
                  rhythm, and pronunciation, allowing them to read full sentences naturally.
                </p>
                <p>
                  To learn more about the technical process behind this synthesis, read our guide on <Link href="/text-to-speech/how-does-text-to-speech-work" className="text-primary hover:underline">how text-to-speech works</Link>. Konthora&rsquo;s voices are generated by the open-weight <Link href="/entity/kokoro" className="text-primary hover:underline">Kokoro neural model</Link> and Microsoft Edge neural voices. If you are choosing between the two engines, <Link href="/guides/kokoro-vs-edge" className="text-primary hover:underline">Kokoro vs Edge</Link> compares them side by side.
                </p>
              </div>
            </section>

            <hr className="border-border/40" />

            {/* ── H2: English Voices Available in Konthora ── */}
            <section aria-labelledby="available-voices">
              <h2
                id="available-voices"
                className="text-2xl sm:text-3xl font-bold text-foreground mb-5"
              >
                English Voices Available in Konthora
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed mb-8">
                <p>
                  Konthora currently exposes 45 English voices (28 Kokoro · 17 Edge) to support a variety of audio workflows.
                  These are split into two major accent groups: American English and British English.
                </p>
              </div>

              {/* H3: American English Voices */}
              <div className="mb-10">
                <h3 className="text-xl font-bold text-foreground flex items-center gap-2 mb-4">
                  <Globe2 className="h-5 w-5 text-primary" />
                  <Link href="/voices/american-english-voices" className="hover:underline text-foreground">
                    American English Voices
                  </Link>
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  There are 37 American English voices available, providing a standard North American pronunciation style.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {americanVoices.map((voice) => {
                    const cardText = (
                      <>
                        <strong className="text-foreground text-sm font-semibold">{voice.name}</strong>
                        <span className="text-xs text-muted-foreground mt-1">{voice.gender}</span>
                      </>
                    );
                    return (
                      <div key={voice.name} className="flex flex-col items-center gap-2 p-4 rounded-lg bg-card border border-border/70 text-center hover:border-primary/40 transition-colors">
                        {voice.href ? (
                          <Link href={voice.href} className="flex flex-col">
                            {cardText}
                          </Link>
                        ) : (
                          <div className="flex flex-col">{cardText}</div>
                        )}
                        <div className="flex items-center gap-2">
                          <VoiceCardPreview
                            voiceId={voice.id}
                            displayName={voice.name}
                            accent={voice.accent}
                            gender={voice.gender}
                            previewUrl={getVoicePreviewSource(voice.id)}
                          />
                          <VoiceFavoriteButton voiceId={voice.id} displayName={voice.name} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* H3: British English Voices */}
              <div>
                <h3 className="text-xl font-bold text-foreground flex items-center gap-2 mb-4">
                  <Globe2 className="h-5 w-5 text-primary" />
                  <Link href="/voices/british-english-voices" className="hover:underline text-foreground">
                    British English Voices
                  </Link>
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  There are 8 British English voices available, offering a traditional UK pronunciation style.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {britishVoices.map((voice) => {
                    const cardText = (
                      <>
                        <strong className="text-foreground text-sm font-semibold">{voice.name}</strong>
                        <span className="text-xs text-muted-foreground mt-1">{voice.gender}</span>
                      </>
                    );
                    return (
                      <div key={voice.name} className="flex flex-col items-center gap-2 p-4 rounded-lg bg-card border border-border/70 text-center hover:border-primary/25 transition-colors">
                        {voice.href ? (
                          <Link href={voice.href} className="flex flex-col">
                            {cardText}
                          </Link>
                        ) : (
                          <div className="flex flex-col">{cardText}</div>
                        )}
                        <div className="flex items-center gap-2">
                          <VoiceCardPreview
                            voiceId={voice.id}
                            displayName={voice.name}
                            accent={voice.accent}
                            gender={voice.gender}
                            previewUrl={getVoicePreviewSource(voice.id)}
                          />
                          <VoiceFavoriteButton voiceId={voice.id} displayName={voice.name} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <hr className="border-border/40" />

            {/* ── H2: Multilingual Voices ── */}
            <section aria-labelledby="multilingual-voices">
              <h2
                id="multilingual-voices"
                className="text-2xl sm:text-3xl font-bold text-foreground mb-5"
              >
                Multilingual Voices
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed mb-8">
                <p>
                  Beyond English, Konthora ships native voices for Hindi, Spanish, French, Italian, Brazilian Portuguese, and Bengali in the same workspace. Each has a dedicated page with a preview, voice specifications, and a link to generate speech.
                </p>
                <p>
                  Full counts, including Edge voices: Spanish 48 (3 Kokoro · 45 Edge), French 14 (1 Kokoro · 13 Edge), Hindi 6 (4 Kokoro · 2 Edge), Italian 6 (2 Kokoro · 4 Edge), Portuguese 6 (3 Kokoro · 3 Edge), and Bengali 4 (0 Kokoro · 4 Edge).
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {multilingualVoices.map((voice) => (
                  <div
                    key={voice.id}
                    className="flex flex-col items-center gap-2 p-4 rounded-lg bg-card border border-border/70 text-center hover:border-primary/25 transition-colors"
                  >
                    <Link
                      href={getVoiceUrl(voice.slug)}
                      className="flex flex-col"
                    >
                      <strong className="text-foreground text-sm font-semibold">{voice.shortName}</strong>
                      <span className="text-xs text-muted-foreground mt-1">
                        {voice.gender === 'female' ? 'Female' : 'Male'} · {voice.language}
                      </span>
                    </Link>
                    <div className="flex items-center gap-2">
                      <VoiceCardPreview
                        voiceId={voice.id}
                        displayName={voice.shortName}
                        accent={voice.accent}
                        gender={voice.gender}
                        previewUrl={getVoicePreviewSource(voice.id)}
                      />
                      <VoiceFavoriteButton voiceId={voice.id} displayName={voice.shortName} />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <hr className="border-border/40" />

            {/* ── H2: Voices by Language ── */}
            <section aria-labelledby="edge-voices">
              <h2
                id="edge-voices"
                className="text-2xl sm:text-3xl font-bold text-foreground mb-5"
              >
                Voices by Language
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed mb-8">
                <p>
                  The full catalogue of 129 voices breaks down by language below. Each card shows the combined total with the Kokoro/Edge split, and the Listen button previews a representative Edge voice for that language — the same voices can be previewed in the workspace before generating, with no job needed. Each language page lists its full set.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {languageGroups.map((group) => {
                  const remaining = group.total - group.examples.length;
                  return (
                    <div
                      key={group.language}
                      className="flex flex-col gap-2 p-4 rounded-lg bg-card border border-border/70 hover:border-primary/25 transition-colors"
                    >
                      <Link
                        href={group.href}
                        className="flex flex-col"
                      >
                        <strong className="text-foreground text-sm font-semibold">
                          {group.language} · {group.total} voices
                        </strong>
                        <span className="text-xs text-muted-foreground mt-1">
                          {group.kokoro} Kokoro · {group.edge} Edge
                        </span>
                        <span className="text-xs text-muted-foreground mt-1">
                          {group.examples.join(', ')}
                          {remaining > 0 ? `, and ${remaining} more` : ''}
                        </span>
                      </Link>
                      <div className="mt-1">
                        <VoiceCardPreview
                          voiceId={group.representative.id}
                          displayName={group.representative.name}
                          accent={group.representative.accent}
                          gender={group.representative.gender}
                          previewUrl={`${API_BASE_URL}/tts/preview/${encodeURIComponent(group.representative.id)}`}
                          contextLabel={`Preview: ${group.representative.name}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <hr className="border-border/40" />

            {/* ── H2: How to Choose the Right Voice ── */}
            <section aria-labelledby="choosing-voice">
              <h2
                id="choosing-voice"
                className="text-2xl sm:text-3xl font-bold text-foreground mb-5"
              >
                How to Choose the Right Voice
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Choosing the right voice depends on the context of your project. Because neural models generate audio based on how they were trained, certain voices naturally fit different styles of content:
                </p>
                <ul className="list-disc pl-5 space-y-2">
                  <li><strong>Target Audience:</strong> Select an accent (American or British) that aligns with your primary listeners. An American voice reading British slang or spellings may sound slightly unnatural.</li>
                  <li><strong>Content Tone:</strong> Some voices have a brighter, faster delivery suited for social media or marketing videos, while others have a steady, measured pacing better suited for e-learning, audiobooks, or documentaries.</li>
                  <li><strong>Clarity:</strong> When generating technical scripts or complex terminology, you may need to preview several voices to see which one handles the specific jargon most clearly.</li>
                </ul>
              </div>
            </section>

            <hr className="border-border/40" />

            {/* ── H2: How Playback Speed Changes the Result ── */}
            <section aria-labelledby="playback-speed">
              <h2
                id="playback-speed"
                className="text-2xl sm:text-3xl font-bold text-foreground mb-5"
              >
                How Playback Speed Changes the Result
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  In addition to picking a voice, you can heavily influence the final result by adjusting the playback speed. Konthora allows you to modify the speed from <strong>0.75×</strong> (slower) up to <strong>1.25×</strong> (faster).
                </p>
                <div className="flex gap-4 items-start bg-secondary/10 p-5 rounded-lg border border-border/70 mt-4">
                  <Gauge className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm">
                      Slowing a voice down can make complex instructions easier to follow, while speeding a voice up can create a sense of urgency or energy. Because the AI is actively rendering the speech, these adjustments preserve pitch and clarity much better than simply speeding up a traditional recording.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <hr className="border-border/40" />

            {/* ── H2: How to Preview and Generate Speech ── */}
            <section aria-labelledby="generate-speech">
              <h2
                id="generate-speech"
                className="text-2xl sm:text-3xl font-bold text-foreground mb-5"
              >
                How to Preview and Generate Speech
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed mb-6">
                <p>
                  All 129 voices are available to test in the <Link href="/text-to-speech" className="text-primary hover:underline">text to speech</Link> workspace.
                  The platform uses a browser-based workflow, meaning you can generate audio immediately without creating an account.
                </p>
                <p>
                  When using the workspace, remember that generations are limited to <strong>2,000 characters</strong> per request to ensure optimal performance. You can export your final voiceover as an <Link href="/formats/mp3-vs-wav" className="text-primary hover:underline">MP3 or WAV</Link> file.
                </p>
                <p className="text-sm border-l-4 border-primary/40 pl-4 italic">
                  Note: Audio files are generated dynamically and stored temporarily. For <Link href="/privacy-policy" className="text-primary hover:underline">privacy</Link> and security, they are not kept permanently on the server. You must download your generated audio during your active browser session.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-center bg-secondary/10 p-6 rounded-xl border border-secondary/20 mt-8">
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">Ready to try these voices?</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Enter your text, select a voice, and generate your audio.
                  </p>
                </div>
                <Link
                  href="/text-to-speech"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg hover:bg-primary/90 hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
                >
                  <AudioLines className="h-4 w-4" aria-hidden="true" />
                  Preview the Voices
                </Link>
              </div>
            </section>

          </div>
        </Container>
      </article>

      {/* ── FAQ SECTION ── */}
      <Section className="bg-secondary/10" id="voices-faq-section">
        <Container className="max-w-4xl">
          <div className="text-center mb-12">
            <h2
              id="voices-faq-heading"
              className="text-2xl sm:text-3xl font-bold text-foreground"
            >
              Frequently Asked Questions
            </h2>
          </div>
          <FAQ items={faqs} />
        </Container>
      </Section>
    </>
  );
}
