import type { Metadata } from 'next';
import { constructMetadata } from '@/lib/metadata';
import { GuidePage } from '@/components/guides/GuidePage';
import { getGuide } from '@/config/guides';

const guide = getGuide('guides/kokoro-vs-edge')!;

export const metadata: Metadata = constructMetadata({
  title: guide.title,
  description: guide.description,
  path: '/guides/kokoro-vs-edge',
});

export default function KokoroVsEdgePage() {
  return <GuidePage guide={guide} />;
}
