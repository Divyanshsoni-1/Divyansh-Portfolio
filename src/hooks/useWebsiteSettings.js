import { useEffect, useState } from 'react';
import { fetchPublicSettings } from '../api/publicApi';

export const DEFAULT_PUBLIC_SETTINGS = {
  brandName: 'DIVYANSH SONI',
  portfolioYear: 'PORTFOLIO / 2026',
  locationLabel: 'JAIPUR, INDIA',
  coordinatesLabel: '26.9124° N · 75.7873° E',
  heroRoles: ['PHOTOGRAPHER', 'DIGITAL CREATOR', 'DEVELOPER'],
  heroHeadline: 'CREATING VISUAL STORIES.',
  heroSubtitle: 'Where unscripted frames, social culture, motion and intelligent code converge.',
  aboutLead:
    "I'm a creative person exploring photography, social media, technology and new ways of telling stories—usually happiest when an idea involves both a lens and a screen.",
  aboutBioParagraphs: [
    "Originally from Udaipur, Rajasthan, I'm currently based in Jaipur while pursuing my B.Tech in Computer Science (AI & Data Science) at JECRC University.",
    'Somewhere along the way, studying technology sat naturally beside photography, visual storytelling, content creation and social media. One side keeps me curious about how systems work; the other keeps me paying attention to people, light and stories worth sharing.',
  ],
  availabilityText:
    'Available for photography assignments, social media management, creative collaborations and technology discussions.',
  contactEmail: 'divyanshsoni090@gmail.com',
  contactPhone: '+91 77370 56319',
  instagramHandle: '@divyanshsonii__',
  instagramUrl: 'https://www.instagram.com/divyanshsonii__/',
  capturesHandle: '@divzz_captures',
  capturesUrl: 'https://www.instagram.com/divzz_captures/',
  githubUrl: 'https://github.com/Divyanshsoni-1',
  linkedinUrl: '',
  seoTitle: 'Divyansh Soni — Photography, Social Media, Videography & Tech',
  seoDescription:
    'Portfolio of Divyansh Soni — photography archives, social media management case studies, videography, and software projects.',
};

let cachedSettings = DEFAULT_PUBLIC_SETTINGS;
let hasLoadedRemoteSettings = false;
let inFlightSettingsPromise = null;

export function invalidateWebsiteSettingsCache(nextSettings = null) {
  hasLoadedRemoteSettings = Boolean(nextSettings);
  inFlightSettingsPromise = null;
  if (nextSettings) {
    cachedSettings = { ...DEFAULT_PUBLIC_SETTINGS, ...nextSettings };
  }
}

function applyDocumentSeo(settings) {
  if (typeof document === 'undefined' || !settings) return;
  if (settings.seoTitle) {
    document.title = settings.seoTitle;
  }
  if (settings.seoDescription) {
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', settings.seoDescription);
  }
}

export function useWebsiteSettings() {
  const [settings, setSettings] = useState(cachedSettings);

  useEffect(() => {
    let cancelled = false;
    applyDocumentSeo(cachedSettings);

    if (hasLoadedRemoteSettings) {
      return undefined;
    }

    if (!inFlightSettingsPromise) {
      inFlightSettingsPromise = fetchPublicSettings()
        .then((res) => {
          if (res?.success && res.settings) {
            cachedSettings = { ...DEFAULT_PUBLIC_SETTINGS, ...res.settings };
            hasLoadedRemoteSettings = true;
          }
          return cachedSettings;
        })
        .catch(() => cachedSettings)
        .finally(() => {
          inFlightSettingsPromise = null;
        });
    }

    inFlightSettingsPromise.then((resolved) => {
      if (!cancelled) {
        setSettings(resolved);
        applyDocumentSeo(resolved);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return settings;
}
