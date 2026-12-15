import React, { useEffect, useState } from 'react';

export type WebsiteRoute =
  | { page: 'home' }
  | { page: 'guides'; subject?: string; language?: string; exam?: string; query?: string }
  | { page: 'guide'; id: string }
  | { page: 'mock-tests' }
  | { page: 'pdf-studio' }
  | { page: 'doubts' }
  | { page: 'study-rooms' }
  | { page: 'editorial'; section: 'about' | 'editorial' | 'privacy' | 'terms' | 'contact' };

const ROUTE_EVENT = 'vidyakosh:navigate';

export function parseLocation(pathname: string, search: string): WebsiteRoute {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);

  if (cleanPath === '/') {
    return { page: 'home' };
  }
  if (cleanPath === '/guides') {
    return {
      page: 'guides',
      subject: params.get('subject') || undefined,
      language: params.get('lang') || undefined,
      exam: params.get('exam') || undefined,
      query: params.get('q') || undefined,
    };
  }
  if (cleanPath.startsWith('/guide/')) {
    const id = decodeURIComponent(cleanPath.slice('/guide/'.length)).trim();
    if (id) return { page: 'guide', id };
    return { page: 'guides' };
  }
  if (cleanPath === '/mock-tests') {
    return { page: 'mock-tests' };
  }
  if (cleanPath === '/pdf-studio') {
    return { page: 'pdf-studio' };
  }
  if (cleanPath === '/doubts') {
    return { page: 'doubts' };
  }
  if (cleanPath === '/study-rooms') {
    return { page: 'study-rooms' };
  }
  if (cleanPath === '/about') {
    return { page: 'editorial', section: 'about' };
  }
  if (cleanPath === '/editorial-policy') {
    return { page: 'editorial', section: 'editorial' };
  }
  if (cleanPath === '/privacy-policy') {
    return { page: 'editorial', section: 'privacy' };
  }
  if (cleanPath === '/terms') {
    return { page: 'editorial', section: 'terms' };
  }
  if (cleanPath === '/contact') {
    return { page: 'editorial', section: 'contact' };
  }

  return { page: 'home' };
}

export function buildGuidesUrl(opts?: {
  subject?: string;
  language?: string;
  exam?: string;
  query?: string;
}): string {
  if (!opts) return '/guides';
  const params = new URLSearchParams();
  if (opts.subject && opts.subject !== 'All') params.set('subject', opts.subject);
  if (opts.language && opts.language !== 'All') params.set('lang', opts.language);
  if (opts.exam && opts.exam !== 'All') params.set('exam', opts.exam);
  if (opts.query && opts.query.trim()) params.set('q', opts.query.trim());
  const qs = params.toString();
  return qs ? `/guides?${qs}` : '/guides';
}

export function editorialPath(
  section: 'about' | 'editorial' | 'privacy' | 'terms' | 'contact',
): string {
  switch (section) {
    case 'about':
      return '/about';
    case 'editorial':
      return '/editorial-policy';
    case 'privacy':
      return '/privacy-policy';
    case 'terms':
      return '/terms';
    case 'contact':
      return '/contact';
  }
}

export function navigate(to: string, options?: { replace?: boolean; preserveScroll?: boolean }): void {
  const current = window.location.pathname + window.location.search;
  if (current !== to) {
    if (options?.replace) {
      window.history.replaceState({}, '', to);
    } else {
      window.history.pushState({}, '', to);
    }
  }
  window.dispatchEvent(new CustomEvent(ROUTE_EVENT));
  if (!options?.preserveScroll) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

export function useWebsiteRoute(): WebsiteRoute {
  const [route, setRoute] = useState<WebsiteRoute>(() =>
    parseLocation(window.location.pathname, window.location.search),
  );

  useEffect(() => {
    const sync = () => {
      setRoute(parseLocation(window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', sync);
    window.addEventListener(ROUTE_EVENT, sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener(ROUTE_EVENT, sync);
    };
  }, []);

  return route;
}

export function updatePageMeta(title: string, description?: string): void {
  document.title = title;
  if (description) {
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    }
  }
}

interface WebsiteLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
}

export const WebsiteLink: React.FC<WebsiteLinkProps> = ({
  href,
  onClick,
  children,
  ...rest
}) => {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      rest.target === '_blank'
    ) {
      return;
    }
    if (href.startsWith('/')) {
      e.preventDefault();
      navigate(href);
    }
  };

  return React.createElement(
    'a',
    { ...rest, href, onClick: handleClick },
    children,
  );
};
