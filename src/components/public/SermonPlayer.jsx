import { VStack } from '@astryxdesign/core/VStack';
import { isVideoSermon } from '../../lib/isVideoSermon';
import SermonArtwork from './SermonArtwork';

/** YouTube plays in place of its thumbnail; Spotify's player sits under the cover art. */
export default function SermonPlayer({ sermon, embedUrl }) {
  if (isVideoSermon(sermon) && embedUrl) {
    return (
      <iframe
        src={embedUrl}
        title={sermon.title}
        className="aspect-video w-full border-0 bg-cover"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        allowFullScreen
      />
    );
  }
  return (
    <VStack className="w-full max-w-md gap-4 lg:ml-auto">
      <SermonArtwork sermon={sermon} />
      {embedUrl && (
        <iframe
          src={embedUrl}
          title={sermon.title}
          height="152"
          className="w-full rounded-xl border-0 bg-cover"
          allow="autoplay; clipboard-write; encrypted-media"
          loading="lazy"
        />
      )}
    </VStack>
  );
}
