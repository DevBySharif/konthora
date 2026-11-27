import type { Metadata } from 'next';
import { constructMetadata } from '@/lib/metadata';
import { GuidePage } from '@/components/guides/GuidePage';
import { getGuide } from '@/config/guides';

const guide = getGuide('guides/podcast-transcription')!;

export const metadata: Metadata = constructMetadata({
  title: guide.title,
  description: guide.description,
  path: '/guides/podcast-transcription',
});

export default function PodcastTranscriptionGuidePage() {
  return <GuidePage guide={guide} />;
}
