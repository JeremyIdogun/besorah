import { useEffect, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Selector } from '@astryxdesign/core/Selector';
import { Text } from '@astryxdesign/core/Text';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { deriveEmbedUrl } from '../../lib/embedUrl';
import { slugify } from '../../lib/slug';
import AdminNotice from './AdminNotice';

const EMPTY_FORM = {
  title: '',
  slug: '',
  contentType: 'article',
  excerpt: '',
  coverImageUrl: '',
  body: '',
  platform: 'youtube',
  externalUrl: '',
  embedUrl: '',
  pillarId: '',
  tags: '',
};

function postToForm(post) {
  if (!post) return EMPTY_FORM;
  return {
    title: post.title || '',
    slug: post.slug || '',
    contentType: post.content_type || 'article',
    excerpt: post.excerpt || '',
    coverImageUrl: post.cover_image_url || '',
    body: post.body || '',
    platform: post.platform || 'youtube',
    externalUrl: post.external_url || '',
    embedUrl: post.embed_url || '',
    pillarId: post.pillar_id || '',
    tags: (post.tags || []).join(', '),
  };
}

export default function PostForm({ post = null, pillars = [], saving = false, error = null, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => postToForm(post));
  const [slugEdited, setSlugEdited] = useState(Boolean(post));

  useEffect(() => {
    setForm(postToForm(post));
    setSlugEdited(Boolean(post));
  }, [post]);

  function handleTitleChange(value) {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: slugEdited ? prev.slug : slugify(value),
    }));
  }

  function handleExternalUrlChange(value) {
    setForm((prev) => ({
      ...prev,
      externalUrl: value,
      embedUrl: deriveEmbedUrl(prev.platform, value) || '',
    }));
  }

  function handlePlatformChange(value) {
    setForm((prev) => ({
      ...prev,
      platform: value,
      embedUrl: deriveEmbedUrl(value, prev.externalUrl) || '',
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit({
      title: form.title,
      slug: slugify(form.slug || form.title),
      contentType: form.contentType,
      excerpt: form.excerpt,
      coverImageUrl: form.coverImageUrl,
      body: form.contentType === 'article' ? form.body : '',
      platform: form.contentType === 'clip' ? form.platform : '',
      externalUrl: form.contentType === 'clip' ? form.externalUrl : '',
      embedUrl: form.contentType === 'clip' ? form.embedUrl : '',
      pillarId: form.pillarId || null,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
    });
  }

  const isEditing = Boolean(post);

  const setField = (field) => (value) => setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <VStack as="form" onSubmit={handleSubmit} className="w-full max-w-[45rem] gap-6">
      <SegmentedControl label="Post type" value={form.contentType} onChange={setField('contentType')}>
        <SegmentedControlItem value="article" label="Article" />
        <SegmentedControlItem value="clip" label="Clip" />
      </SegmentedControl>

      <TextInput label="Title" width="100%" required value={form.title} onChange={handleTitleChange} />

      <TextInput
        label="Link name"
        description={isEditing ? 'Changing this changes the post’s web address.' : 'Used in the web address.'}
        width="100%"
        required
        value={form.slug}
        onChange={(value) => {
          setSlugEdited(true);
          setField('slug')(value);
        }}
      />

      <TextArea
        label="Excerpt"
        description="One or two sentences for the blog list and search results."
        rows={2}
        width="100%"
        value={form.excerpt}
        onChange={setField('excerpt')}
      />

      <TextInput
        label="Cover image link"
        isOptional
        width="100%"
        value={form.coverImageUrl}
        onChange={setField('coverImageUrl')}
        placeholder="https://…"
      />

      {form.contentType === 'article' ? (
        <TextArea
          label="Article"
          description="Written in Markdown: # for a heading, ** for bold, > for a quote."
          rows={18}
          width="100%"
          value={form.body}
          onChange={setField('body')}
        />
      ) : (
        <>
          <SegmentedControl label="Platform" value={form.platform} onChange={handlePlatformChange}>
            <SegmentedControlItem value="youtube" label="YouTube" />
            <SegmentedControlItem value="instagram" label="Instagram" />
          </SegmentedControl>
          <VStack gap={2}>
            <TextInput
              label="Video or post link"
              width="100%"
              required
              value={form.externalUrl}
              onChange={handleExternalUrlChange}
              placeholder={form.platform === 'instagram' ? 'https://www.instagram.com/reel/…' : 'https://www.youtube.com/watch?v=…'}
            />
            {form.externalUrl && (
              <Text color="secondary" className="[overflow-wrap:anywhere]">
                {form.embedUrl
                  ? `The clip will play on the page from ${form.embedUrl}`
                  : 'This link can’t be played on the page. Check that it matches the platform above.'}
              </Text>
            )}
          </VStack>
        </>
      )}

      <Selector
        label="Theme"
        isOptional
        width="100%"
        placeholder="No theme"
        hasClear
        options={pillars.map((pillar) => ({ value: pillar.id, label: pillar.name }))}
        value={form.pillarId || null}
        onChange={(value) => setField('pillarId')(value || '')}
      />

      <TextInput
        label="Tags"
        isOptional
        description="Separate them with commas."
        width="100%"
        value={form.tags}
        onChange={setField('tags')}
        placeholder="grace, discipleship"
      />

      <AdminNotice error={error} />

      <HStack gap={2}>
        <Button type="submit" variant="primary" label={isEditing ? 'Save post' : 'Create draft'} isLoading={saving} />
        {onCancel && <Button label="Cancel" isDisabled={saving} onClick={onCancel} />}
      </HStack>
    </VStack>
  );
}
