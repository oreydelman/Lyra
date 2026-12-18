import { useEffect } from 'react';

import { DEFAULT_OG_IMAGE_URL } from '@/constants/Site';

interface PageSeoProps {
  title: string;
  description: string;
  canonical: string;
  ogType?: string;
  image?: string;
  imageAlt?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

const DEFAULT_IMAGE = DEFAULT_OG_IMAGE_URL;

const upsertByName = (name: string, content: string) => {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);

  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', name);
    document.head.appendChild(tag);
  }

  const previous = tag.getAttribute('content');
  tag.setAttribute('content', content);

  return () => {
    if (previous === null) {
      tag.remove();
      return;
    }

    tag.setAttribute('content', previous);
  };
};

const upsertByProperty = (property: string, content: string) => {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);

  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('property', property);
    document.head.appendChild(tag);
  }

  const previous = tag.getAttribute('content');
  tag.setAttribute('content', content);

  return () => {
    if (previous === null) {
      tag.remove();
      return;
    }

    tag.setAttribute('content', previous);
  };
};

const upsertCanonical = (href: string) => {
  let tag = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

  if (!tag) {
    tag = document.createElement('link');
    tag.setAttribute('rel', 'canonical');
    document.head.appendChild(tag);
  }

  const previous = tag.getAttribute('href');
  tag.setAttribute('href', href);

  return () => {
    if (previous === null) {
      tag.remove();
      return;
    }

    tag.setAttribute('href', previous);
  };
};

const PageSeo = ({
  title,
  description,
  canonical,
  ogType = 'website',
  image = DEFAULT_IMAGE,
  imageAlt,
  publishedTime,
  modifiedTime,
}: PageSeoProps) => {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;
    const alt = imageAlt ?? title;

    const restores = [
      upsertByName('description', description),
      upsertCanonical(canonical),
      upsertByProperty('og:title', title),
      upsertByProperty('og:description', description),
      upsertByProperty('og:type', ogType),
      upsertByProperty('og:url', canonical),
      upsertByProperty('og:site_name', 'Lyra'),
      upsertByProperty('og:locale', 'he_IL'),
      upsertByProperty('og:image', image),
      upsertByProperty('og:image:alt', alt),
      upsertByName('twitter:card', 'summary_large_image'),
      upsertByName('twitter:title', title),
      upsertByName('twitter:description', description),
      upsertByName('twitter:image', image),
      upsertByName('twitter:image:alt', alt),
    ];

    if (ogType === 'article') {
      restores.push(upsertByProperty('article:author', 'Lyra'));
      if (publishedTime) {
        restores.push(upsertByProperty('article:published_time', publishedTime));
      }
      if (modifiedTime) {
        restores.push(upsertByProperty('article:modified_time', modifiedTime));
      }
    }

    return () => {
      document.title = previousTitle;
      restores.forEach(restore => restore());
    };
  }, [title, description, canonical, ogType, image, imageAlt, publishedTime, modifiedTime]);

  return null;
};

export default PageSeo;
