import { useEffect } from 'react';
import { useSite } from '../context/SiteContext';

interface SeoHeadProps {
  title: string;
  description: string;
  path?: string;
  ogImage?: string;
  noIndex?: boolean;
}

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

export function SeoHead({ title, description, path, ogImage, noIndex }: SeoHeadProps) {
  const { settings, seoPages } = useSite();

  useEffect(() => {
    const currentPath = path || window.location.pathname;
    const override = seoPages.find((p) => p.routePath === currentPath);

    const finalTitle = override?.title || `${title} | ${settings.companyName}`;
    const finalDescription = override?.description || description || settings.defaultSeoDescription || '';
    const canonicalUrl = `${window.location.origin}${currentPath}`;

    document.title = finalTitle;
    setMetaTag('meta[name="description"]', 'name', 'description', finalDescription);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', finalTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', finalDescription);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', settings.companyName);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', finalTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', finalDescription);
    setMetaTag('meta[name="robots"]', 'name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    const img = override?.ogImage || ogImage;
    if (img) {
      const fullImg = img.startsWith('/') ? `${window.location.origin}${img}` : img;
      setMetaTag('meta[property="og:image"]', 'property', 'og:image', fullImg);
      setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', fullImg);
    }

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const jsonLdId = 'businesscore-jsonld';
    let script = document.getElementById(jsonLdId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = jsonLdId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    const structuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          name: settings.companyName,
          url: window.location.origin,
          email: settings.email,
          telephone: settings.phone || undefined,
          description: settings.tagline || finalDescription,
        },
        {
          '@type': 'LocalBusiness',
          name: settings.companyName,
          address: settings.address || undefined,
          telephone: settings.phone || undefined,
          email: settings.email,
          url: window.location.origin,
        },
      ],
    };
    script.textContent = JSON.stringify(structuredData);
  }, [title, description, path, ogImage, noIndex, settings, seoPages]);

  return null;
}
