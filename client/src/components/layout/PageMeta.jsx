// src/components/layout/PageMeta.jsx
// Sets document title and <meta name="robots"> per route.
import { useEffect } from 'react';

export default function PageMeta({ title, noindex = false }) {
  useEffect(() => {
    if (title) {
      document.title = title;
    }
    let meta = document.querySelector('meta[name="robots"]');
    if (noindex) {
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'robots');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', 'noindex, nofollow');
    } else if (meta) {
      meta.setAttribute('content', 'index, follow');
    }
  }, [title, noindex]);

  return null;
}
