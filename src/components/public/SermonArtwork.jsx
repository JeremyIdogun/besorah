import { Headphones, Play } from 'lucide-react';
import { VStack } from '@astryxdesign/core/VStack';
import { isVideoSermon } from '../../lib/isVideoSermon';

/**
 * The sermon's own artwork, never cropped into: YouTube thumbnails are wide and
 * Spotify covers are square. `isMounted` sets either one in the same wide frame,
 * so a column of them lines up.
 */
export default function SermonArtwork({ sermon, isMounted = false, className = '' }) {
  const isVideo = isVideoSermon(sermon);
  const frame = isVideo || isMounted ? 'aspect-video' : 'aspect-square';

  if (!sermon.image_url) {
    const Icon = isVideo ? Play : Headphones;
    return (
      <VStack align="center" justify="center" className={`w-full bg-hero-bg text-gold ${frame} ${className}`}>
        <Icon aria-hidden="true" size={24} strokeWidth={1.5} />
      </VStack>
    );
  }

  return (
    <img
      src={sermon.image_url}
      alt=""
      width="640"
      height={isVideo ? 360 : 640}
      loading="lazy"
      className={`w-full bg-hero-bg ${isVideo ? 'object-cover' : 'object-contain'} ${frame} ${className}`}
    />
  );
}
