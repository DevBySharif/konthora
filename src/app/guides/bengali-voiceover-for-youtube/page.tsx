import type { Metadata } from 'next';
import { constructMetadata } from '@/lib/metadata';
import { GuidePage } from '@/components/guides/GuidePage';
import { getGuide } from '@/config/guides';

const guide = getGuide('guides/bengali-voiceover-for-youtube')!;

export const metadata: Metadata = constructMetadata({
  title: guide.title,
  description: guide.description,
  path: '/guides/bengali-voiceover-for-youtube',
});

export default function BengaliVoiceoverForYouTubePage() {
  return <GuidePage guide={guide} />;
}
