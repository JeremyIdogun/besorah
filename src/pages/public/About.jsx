import { useLocation } from 'react-router-dom';
import { Button } from '@astryxdesign/core/Button';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import PageBody from '../../components/public/PageBody';
import PageCover from '../../components/public/PageCover';
import { useMeta } from '../../hooks/useMeta';

function Topic({ title, children }) {
  return (
    <Grid
      as="section"
      className="gap-4 border-t border-line pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16"
    >
      <Heading level={2} className="font-display text-entry">{title}</Heading>
      <VStack className="max-w-[65ch] gap-5">{children}</VStack>
    </Grid>
  );
}

function Paragraph({ children }) {
  return <Text as="p" display="block" className="text-lg leading-relaxed text-ink">{children}</Text>;
}

export default function About() {
  const { pathname } = useLocation();
  useMeta({
    title: 'About Besorah',
    description: 'Learn about Besorah, a platform for discovering Christian sermons organised by theme.',
    url: `${window.location.origin}${pathname}`,
  });

  return (
    <VStack className="bg-page">
      <PageCover>
        <Grid className="items-end gap-10 lg:grid-cols-2 lg:gap-16">
          <VStack className="gap-6">
            <Heading level={1} className="font-display text-hero">About Besorah</Heading>
            <Text display="block" color="secondary" className="max-w-[45ch] text-xl leading-normal">
              Besorah is the Hebrew word for “good news”. This platform exists to help people discover
              Christian sermons organised by theme, making it easier to find preaching that speaks to
              where you are in your faith journey.
            </Text>
          </VStack>
          <Text lang="he" dir="rtl" className="self-end font-display text-hebrew text-gold lg:justify-self-end">
            בְּשׂוֹרָה
          </Text>
        </Grid>
      </PageCover>

      <PageBody>
        <VStack className="gap-14">
          <Topic title="What are the themes?">
            <Paragraph>
              Each theme is a foundational topic of the Christian faith, from Salvation and Prayer to
              Family and Discipleship. When you browse a theme, you’ll find sermons from different
              preachers and churches, all speaking to it.
            </Paragraph>
          </Topic>
          <Topic title="How it works">
            <Paragraph>
              We curate sermons from YouTube and Spotify, review each one for quality and relevance,
              and tag them to the appropriate themes. Every sermon you see on Besorah has been
              reviewed and approved before it appears on the site.
            </Paragraph>
            <Paragraph>
              Besorah simply points you to sermons hosted on their original platforms, YouTube and
              Spotify. We do not host, own, or claim any rights over the sermon content. All sermons
              remain the property of their respective creators and churches.
            </Paragraph>
          </Topic>
          <Topic title="Getting started">
            <Paragraph>
              If you’re new to the faith or exploring Christianity, we recommend starting with the{' '}
              <Link href="/pillar/salvation" type="inherit" hasUnderline>Salvation</Link> theme.
              Otherwise, browse our themes on the homepage or use the search to find sermons by title,
              preacher, or church.
            </Paragraph>
            <HStack wrap="wrap" gap={3}>
              <Button variant="primary" size="lg" label="Browse themes" href="/" />
              <Button size="lg" label="Search sermons" href="/search" />
            </HStack>
          </Topic>
        </VStack>
      </PageBody>
    </VStack>
  );
}
