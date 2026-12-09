import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Experience } from '../models/Experience.js';
import { Photo } from '../models/Photo.js';
import { SeedMeta } from '../models/SeedMeta.js';
import { Skill } from '../models/Skill.js';
import { SkillCategory } from '../models/SkillCategory.js';
import { SocialProject } from '../models/SocialProject.js';
import { TechProject } from '../models/TechProject.js';
import { VideoProject } from '../models/VideoProject.js';
import { WebsiteSetting } from '../models/WebsiteSetting.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MANIFEST_PATH = path.resolve(__dirname, '../../../src/data/generatedPhotoManifest.json');

const SEED_KEY = 'initial_portfolio_v1';

const ARTIST_SUBJECTS = [
  { id: 'varun-dhawan', name: 'Varun Dhawan', section: 'celebrities-events' },
  { id: 'ananya-panday', name: 'Ananya Panday', section: 'celebrities-events' },
  { id: 'harsh-gujral', name: 'Harsh Gujral', section: 'celebrities-events' },
  { id: 'zakir-khan', name: 'Zakir Khan', section: 'celebrities-events' },
  { id: 'kartik-aaryan', name: 'Kartik Aaryan', section: 'celebrities-events' },
  { id: 'karan-aujla', name: 'Karan Aujla', section: 'concerts-live-music' },
  { id: 'aditya-rikhari', name: 'Aditya Rikhari', section: 'concerts-live-music' },
  { id: 'bella', name: 'Bella', section: 'concerts-live-music' },
  { id: 'panther', name: 'Panther', section: 'concerts-live-music' },
  { id: 'b-praak', name: 'B Praak', section: 'concerts-live-music' },
  { id: 'ap-dhillon', name: 'AP Dhillon', section: 'concerts-live-music' },
  { id: 'farhan-akhtar', name: 'Farhan Akhtar', section: 'concerts-live-music' },
];

const ARTIST_BY_ID = new Map(ARTIST_SUBJECTS.map((artist) => [artist.id, artist]));

const KNOWN_PHOTO_METADATA = {
  '_MG_6451.jpg': {
    id: 'travel-_MG_6451',
    title: 'Amer Ramparts Through Scalloped Arch',
    series: 'Amer Fort, Jaipur',
    width: 5082,
    height: 3388,
    order: 1,
    featured: true,
  },
  '_MG_6514-Enhanced-NR.jpg': {
    id: 'travel-_MG_6514-Enhanced-NR',
    title: 'Ceremonial Elephant Portrait',
    series: 'Amer Fort, Jaipur',
    width: 3456,
    height: 5184,
    order: 2,
  },
  '_MG_6520.jpg': {
    id: 'travel-_MG_6520',
    title: 'Ascent Along the Fort Wall',
    series: 'Amer Fort, Jaipur',
    width: 3448,
    height: 5172,
    order: 3,
  },
  '_MG_6527.jpg': {
    id: 'travel-_MG_6527',
    title: 'Pigment & Texture Study',
    series: 'Amer Fort, Jaipur',
    width: 3456,
    height: 5184,
    order: 4,
  },
  '_MG_6653.jpg': {
    id: 'travel-_MG_6653',
    title: 'Chhatri Dome & Pigeons',
    series: 'Amer Fort, Jaipur',
    width: 5073,
    height: 3382,
    order: 5,
  },
  'IMG_0073.jpg': {
    id: 'portrait-IMG_0073',
    title: 'Confetti Walk Arrival',
    series: 'Campus Premiere, Jaipur',
    width: 3171,
    height: 4756,
    order: 6,
  },
  'IMG_0092.jpg': {
    id: 'portrait-IMG_0092',
    title: 'Stage Confetti Shower',
    series: 'Campus Premiere, Jaipur',
    width: 3171,
    height: 4756,
    order: 7,
  },
  'IMG_0103.jpg': {
    id: 'portrait-IMG_0103',
    title: 'Candid Stage Smile',
    series: 'Campus Premiere, Jaipur',
    width: 2265,
    height: 3397,
    order: 8,
  },
  'IMG_0112.jpg': {
    id: 'portrait-IMG_0112',
    title: 'Unscripted Laughter',
    series: 'Campus Premiere, Jaipur',
    width: 3003,
    height: 4505,
    order: 9,
  },
  'IMG_0163.jpg': {
    id: 'portrait-IMG_0163',
    title: 'Golden Hour Profile',
    series: 'Campus Premiere, Jaipur',
    width: 3493,
    height: 5239,
    order: 10,
  },
  'IMG_0181.jpg': {
    id: 'portrait-IMG_0181',
    title: 'Sunlit Editorial Portrait',
    series: 'Campus Premiere, Jaipur',
    width: 4000,
    height: 6000,
    order: 11,
  },
  'IMG_0202.jpg': {
    id: 'portrait-IMG_0202',
    title: 'Close-Up Expression',
    series: 'Campus Premiere, Jaipur',
    width: 3893,
    height: 5839,
    order: 12,
  },
  'IMG_0212.jpg': {
    id: 'portrait-IMG_0212',
    title: 'Orchid Bouquet Portrait',
    series: 'Campus Premiere, Jaipur',
    width: 3893,
    height: 5839,
    order: 13,
  },
  'DSC_9745.jpg': {
    id: 'concert-DSC_9745',
    title: 'Smoke Wall & Confetti Finale',
    series: 'Zakir Khan Live · Jaipur',
    width: 5827,
    height: 3890,
    order: 14,
  },
  'DSC_9516.jpg': {
    id: 'concert-DSC_9516',
    title: 'Storyteller in Warm Key Light',
    series: 'Zakir Khan Live · Jaipur',
    width: 5603,
    height: 3740,
    order: 15,
  },
  'DSC_9674.jpg': {
    id: 'concert-DSC_9674',
    title: 'Slow-Shutter Light Trails',
    series: 'Zakir Khan Live · Jaipur',
    width: 6008,
    height: 4011,
    order: 16,
  },
  'DSC_9462.jpg': {
    id: 'concert-DSC_9462',
    title: 'Under the Stage Rig',
    series: 'Zakir Khan Live · Jaipur',
    width: 3828,
    height: 5734,
    order: 17,
  },
  'DSC_9534.jpg': {
    id: 'concert-DSC_9534',
    title: 'Backlight Halo Gesture',
    series: 'Zakir Khan Live · Jaipur',
    width: 5316,
    height: 3549,
    order: 18,
  },
  'DSC_9563.jpg': {
    id: 'concert-DSC_9563',
    title: 'Commanding the Stage',
    series: 'Zakir Khan Live · Jaipur',
    width: 5954,
    height: 3975,
    order: 19,
  },
  'DSC_9596.jpg': {
    id: 'concert-DSC_9596',
    title: 'Intimate Stage Rim Light',
    series: 'Zakir Khan Live · Jaipur',
    width: 6016,
    height: 4016,
    order: 20,
  },
  'DSC_9740.jpg': {
    id: 'concert-DSC_9740',
    title: 'Pyrotechnic Sky Trails',
    series: 'Zakir Khan Live · Jaipur',
    width: 5853,
    height: 3907,
    order: 21,
  },
  'SaveClip.App_642404662_17916247671294577_395515001306894486_n.jpg': {
    id: 'concert-642404662',
    title: 'Single Spotlight Beam',
    series: 'Farhan Live · Jaipur',
    width: 1440,
    height: 960,
    order: 22,
  },
  'SaveClip.App_642395203_17916247590294577_1087171950549599270_n.jpg': {
    id: 'concert-642395203',
    title: 'Solitude at the Mic',
    series: 'Farhan Live · Jaipur',
    width: 1440,
    height: 960,
    order: 23,
  },
  'SaveClip.App_642493379_17916247731294577_2917241793358922170_n.jpg': {
    id: 'concert-642493379',
    title: 'Silver Fireworks & Confetti',
    series: 'Farhan Live · Jaipur',
    width: 1440,
    height: 960,
    order: 24,
  },
  'SaveClip.App_642386142_17916247653294577_3296489041909074270_n.jpg': {
    id: 'concert-642386142',
    title: 'Twin Flame Columns',
    series: 'Farhan Live · Jaipur',
    width: 1440,
    height: 960,
    order: 25,
  },
  'SaveClip.App_643567132_17916247626294577_1067767179394711995_n.jpg': {
    id: 'concert-643567132',
    title: 'Four Flames Over Blue Stage',
    series: 'Farhan Live · Jaipur',
    width: 1440,
    height: 960,
    order: 26,
  },
  'SaveClip.App_643626629_17916247566294577_6627758262827762380_n.jpg': {
    id: 'concert-643626629',
    title: 'Spotlight Emblem',
    series: 'Farhan Live · Jaipur',
    width: 1440,
    height: 960,
    order: 27,
  },
  'IMG_5480.jpg': {
    id: 'concert-IMG_5480',
    title: 'Silhouette in Smoke Plume',
    series: 'One of One Tour',
    width: 2268,
    height: 4032,
    order: 28,
  },
  'IMG_5611.jpg': {
    id: 'concert-IMG_5611',
    title: 'Flying-V & Laser Lines',
    series: 'One of One Tour',
    width: 3840,
    height: 2160,
    order: 29,
  },
  'IMG_5428.jpg': {
    id: 'concert-IMG_5428',
    title: 'Crimson Stage Opening',
    series: 'One of One Tour',
    width: 3611,
    height: 2031,
    order: 30,
  },
  'IMG_5435.jpg': {
    id: 'concert-IMG_5435',
    title: 'Electric Blue Takeover',
    series: 'One of One Tour',
    width: 3242,
    height: 1824,
    order: 31,
  },
  'IMG_5486.jpg': {
    id: 'concert-IMG_5486',
    title: 'Lasers & Streamers',
    series: 'One of One Tour',
    width: 2115,
    height: 3760,
    order: 32,
  },
  'IMG_5533.jpg': {
    id: 'concert-IMG_5533',
    title: 'Brass Section Encore',
    series: 'One of One Tour',
    width: 3439,
    height: 1934,
    order: 33,
  },
  'IMG_5534.jpg': {
    id: 'concert-IMG_5534',
    title: 'Pyro Jets & Silhouettes',
    series: 'One of One Tour',
    width: 3439,
    height: 1934,
    order: 34,
  },
  'IMG_5535.jpg': {
    id: 'concert-IMG_5535',
    title: 'Full Arena Production',
    series: 'One of One Tour',
    width: 3439,
    height: 1934,
    order: 35,
  },
  'IMG_5540.jpg': {
    id: 'concert-IMG_5540',
    title: 'Six CO2 Geysers',
    series: 'One of One Tour',
    width: 3439,
    height: 2130,
    order: 36,
  },
  'IMG_5712.jpg': {
    id: 'concert-IMG_5712',
    title: 'Hands to the Rafters',
    series: 'One of One Tour',
    width: 1934,
    height: 3439,
    order: 37,
  },
  'IMG_5728.jpg': {
    id: 'concert-IMG_5728',
    title: 'Magenta Confetti Storm',
    series: 'One of One Tour',
    width: 3796,
    height: 2135,
    order: 38,
  },
  'IMG_5730.jpg': {
    id: 'concert-IMG_5730',
    title: 'Amber Beams & LED Grid',
    series: 'One of One Tour',
    width: 3602,
    height: 2026,
    order: 39,
  },
  'IMG_5745.jpg': {
    id: 'concert-IMG_5745',
    title: 'Facing the Horizon',
    series: 'One of One Tour',
    width: 3840,
    height: 2160,
    order: 40,
  },
  'IMG_0663.jpg': {
    id: 'concert-IMG_0663',
    title: 'Acoustic Ensemble in Violet',
    series: 'Aditya Rikhari Live',
    width: 2160,
    height: 3840,
    order: 41,
  },
  'IMG_0672.jpg': {
    id: 'concert-IMG_0672',
    title: 'Blue Haze Silhouette',
    series: 'Aditya Rikhari Live',
    width: 3840,
    height: 2160,
    order: 42,
  },
};

const SERIES_DEFAULT_ARTISTS = {
  'One of One Tour': ['ap-dhillon'],
  'Zakir Khan Live · Jaipur': ['zakir-khan'],
  'Farhan Live · Jaipur': ['farhan-akhtar'],
  'Aditya Rikhari Live': ['aditya-rikhari'],
};

const FILENAME_ARTISTS = {
  'IMG_0073.jpg': ['kartik-aaryan', 'ananya-panday'],
  'IMG_0092.jpg': ['kartik-aaryan', 'ananya-panday'],
  'IMG_0103.jpg': ['kartik-aaryan'],
  'IMG_0112.jpg': ['kartik-aaryan', 'ananya-panday'],
  'IMG_0163.jpg': ['kartik-aaryan'],
  'IMG_0181.jpg': ['ananya-panday'],
  'IMG_0202.jpg': ['ananya-panday'],
  'IMG_0212.jpg': ['ananya-panday'],
  // Unconfirmed co-performer only — explicitly unattributed
  'IMG_5480.jpg': [],
};

function formatArtistNames(names) {
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
}

function resolveArchiveCategory({ category, subcategory, artists }) {
  if (
    Array.isArray(artists) &&
    artists.some((artistId) => ARTIST_BY_ID.get(artistId)?.section === 'celebrities-events')
  ) {
    return 'celebrities-events';
  }
  if (
    (Array.isArray(artists) &&
      artists.some((artistId) => ARTIST_BY_ID.get(artistId)?.section === 'concerts-live-music')) ||
    category === 'events'
  ) {
    return 'concerts-live-music';
  }
  if (category === 'nature-travel' && subcategory === 'travel') {
    return 'travel';
  }
  if (category === 'nature-travel') {
    return 'nature-wildlife';
  }
  if (category === 'commercial') {
    return 'commercial';
  }
  return 'portraits';
}

const DEFAULT_SOCIAL_PROJECTS = [
  {
    slug: 'the-eventum',
    title: 'THE EVENTUM',
    role: 'SOCIAL MEDIA MANAGER',
    context: 'Campus event discovery and updates platform.',
    description:
      'Social media content, event communication, creative planning and audience engagement tailored around campus happenings and real-time updates.',
    services: [
      'Social Media Content',
      'Event Communication',
      'Creative Planning',
      'Audience Engagement',
    ],
    images: [],
    metrics: [],
    metricsNote: '',
    links: [
      { label: 'VISIT WEBSITE', url: 'https://theeventum.com/', primary: true },
      {
        label: 'INSTAGRAM @THE_EVENTUM_',
        url: 'https://www.instagram.com/the_eventum_/',
        primary: false,
      },
    ],
    featured: true,
    published: true,
    order: 1,
  },
  {
    slug: 'yelora-travels',
    title: 'YELORA TRAVELS',
    role: 'COMMUNITY & SOCIAL MEDIA',
    context: 'Travel community & digital storytelling.',
    description:
      'Community engagement, travel-related content and digital communication focused on clear destination storytelling and audience connection.',
    services: ['Community Engagement', 'Travel Content', 'Digital Communication'],
    images: [],
    metrics: [],
    metricsNote: '',
    links: [
      {
        label: 'INSTAGRAM @YELORATRAVELCLUB',
        url: 'https://www.instagram.com/yeloratravelclub/',
        primary: false,
      },
    ],
    featured: false,
    published: true,
    order: 2,
  },
  {
    slug: 'temple-trust',
    title: 'TEMPLE TRUST',
    role: 'SOCIAL MEDIA & CONTENT GROWTH',
    context: 'Digital community presence built from the ground up.',
    description:
      'Structured content planning, visual storytelling and regular publishing built to establish an authentic community presence from the ground up.',
    services: ['Content Planning', 'Visual Storytelling', 'Community Publishing'],
    images: [],
    metrics: [
      { value: '0 → 5K+', label: 'Followers reported' },
      { value: '1M+', label: 'Reach reported' },
    ],
    metricsNote:
      'Figures above reflect page results as reported for this work rather than independently audited analytics.',
    links: [],
    featured: false,
    published: true,
    order: 3,
  },
];

const DEFAULT_VIDEO_PROJECTS = [
  {
    slug: 'slot-featured-event',
    slotLabel: 'MEDIA SLOT 01 — FEATURED',
    category: 'Concert & Live Event Coverage',
    title: 'Featured Concert & Live Stage Reel',
    description:
      'Placeholder slot reserved for full-width 16:9 live performance coverage or lead showreel.',
    videoSrc: '/portfolio-assets/videos/concertAp.mp4',
    posterSrc: '',
    aspectRatio: '16 / 9',
    ratioLabel: '16:9 WIDESCREEN',
    storageProvider: 'local',
    featured: true,
    published: true,
    order: 1,
  },
  {
    slug: 'slot-vertical-reel',
    slotLabel: 'MEDIA SLOT 02 — VERTICAL REEL',
    category: 'Social Media Reels',
    title: 'Vertical Short-Form Edit',
    description:
      'Placeholder slot designed for native 9:16 vertical cuts without stretching or cropping.',
    videoSrc: '',
    posterSrc: '',
    aspectRatio: '9 / 16',
    ratioLabel: '9:16 VERTICAL',
    storageProvider: 'placeholder',
    featured: false,
    published: true,
    order: 2,
  },
  {
    slug: 'slot-event-highlights',
    slotLabel: 'MEDIA SLOT 03 — HIGHLIGHTS',
    category: 'Event Highlights',
    title: 'Event Recap & Atmosphere Cut',
    description:
      'Placeholder slot reserved for event highlight edits and audience atmosphere sequences.',
    videoSrc: '',
    posterSrc: '',
    aspectRatio: '16 / 9',
    ratioLabel: '16:9 LANDSCAPE',
    storageProvider: 'placeholder',
    featured: false,
    published: true,
    order: 3,
  },
  {
    slug: 'slot-bts-story',
    slotLabel: 'MEDIA SLOT 04 — BTS STORY',
    category: 'Behind-the-Scenes Content',
    title: 'Behind-the-Scenes & Visual Story',
    description:
      'Placeholder slot for candid rehearsal frames, crew setup or short-form narrative cuts.',
    videoSrc: '',
    posterSrc: '',
    aspectRatio: '16 / 9',
    ratioLabel: '16:9 LANDSCAPE',
    storageProvider: 'placeholder',
    featured: false,
    published: true,
    order: 4,
  },
];

const DEFAULT_TECH_PROJECTS = [
  {
    slug: 'fraudguard',
    projectCode: 'PRJ_01',
    contextTag: 'PYTHON · STREAMLIT · ML ANALYTICS',
    title: 'FraudGuard',
    description:
      'An intelligent fraud detection platform designed to analyse transaction data, identify suspicious patterns and present actionable insights through an interactive interface.',
    technologies: ['Python', 'Streamlit', 'Scikit-learn', 'Pandas', 'NumPy', 'Plotly', 'SHAP', 'SQLite'],
    features: [
      'Universal CSV Analysis',
      'Intelligent Model Routing',
      'Fraud Risk Detection',
      'Data Quality Assessment',
      'Interactive Analytics',
      'Transaction History',
      'Explainable AI & Reports',
    ],
    highlights: [],
    thumbnailUrl: '',
    githubUrl: 'https://github.com/Divyanshsoni-1/FraudGuard',
    liveUrl: 'https://frauddguard.streamlit.app/',
    status: 'Live',
    featured: true,
    published: true,
    order: 1,
  },
  {
    slug: 'detecta',
    projectCode: 'PRJ_02',
    contextTag: 'STUDENT INNOVATION · SMART INDIA HACKATHON 2025',
    title: 'Detecta',
    description:
      'A certificate and academic credential verification concept focused on addressing fake degree and document fraud through a digital verification platform.',
    technologies: ['Digital Verification', 'Document Security', 'Web Platform'],
    features: [],
    highlights: [
      {
        tag: '01 // PROBLEM',
        title: 'Problem',
        text: 'Fake academic certificates and degree verification.',
      },
      {
        tag: '02 // CONCEPT',
        title: 'Concept',
        text: 'Digital credential verification.',
      },
      {
        tag: '03 // FOCUS',
        title: 'Focus',
        text: 'Trust, authenticity and easier verification.',
      },
    ],
    thumbnailUrl: '',
    githubUrl: '',
    liveUrl: '',
    status: 'Concept',
    featured: false,
    published: true,
    order: 2,
  },
];

const DEFAULT_EXPERIENCES = [
  {
    slug: 'photography-content',
    organization: 'Independent / Multi-Industry',
    role: 'Photography & Content Creation',
    eyebrow: 'PRACTICE · 2–3 YEARS',
    description:
      'Around 2–3 years of hands-on photography and visual content creation, evolving from live stage frames into multi-industry shoots.',
    highlights: [
      'Concert photography and visual storytelling across live events.',
      'Recent part-time commercial shoots spanning gyms, hospitals, products, real estate, and cafes.',
      'Post-production and video cutting with Adobe Lightroom, Photoshop, and Premiere Pro.',
    ],
    startDate: '2023',
    endDate: '',
    currentlyWorking: true,
    links: [],
    reportedMetrics: [],
    reportedNote: '',
    hasArchivePreview: true,
    published: true,
    order: 1,
  },
  {
    slug: 'the-eventum',
    organization: 'The Eventum',
    role: 'Social Media Manager',
    eyebrow: 'SOCIAL MEDIA MANAGEMENT',
    description:
      'Led social media management and content planning centered on active event discovery and clear audience communication.',
    highlights: [
      'Planned and structured recurring Instagram content tailored to event announcements.',
      'Shaped event communication and day-to-day digital brand presence.',
    ],
    startDate: '',
    endDate: '',
    currentlyWorking: false,
    links: [
      { label: 'WEBSITE', url: 'https://theeventum.com/', primary: true },
      { label: 'INSTAGRAM @THE_EVENTUM_', url: 'https://www.instagram.com/the_eventum_/', primary: false },
    ],
    reportedMetrics: [],
    reportedNote: '',
    hasArchivePreview: false,
    published: true,
    order: 2,
  },
  {
    slug: 'yelora-travels',
    organization: 'Yelora Travels',
    role: 'Community & Social Media',
    eyebrow: 'COMMUNITY & SOCIAL MEDIA',
    description:
      'Supported social media content creation and community engagement around travel storytelling and destination communication.',
    highlights: [
      'Maintained community interaction across social channels.',
      'Contributed to travel-oriented content curation and audience engagement.',
    ],
    startDate: '',
    endDate: '',
    currentlyWorking: false,
    links: [],
    reportedMetrics: [],
    reportedNote: '',
    hasArchivePreview: false,
    published: true,
    order: 3,
  },
  {
    slug: 'temple-trust',
    organization: 'Temple Trust',
    role: 'Social Media & Content Growth',
    eyebrow: 'SOCIAL MEDIA GROWTH & CONTENT',
    description:
      'Contributed to structured content planning, publishing consistency and digital community growth for a temple trust social page.',
    highlights: ['Focused on accessible storytelling and regular community updates.'],
    startDate: '',
    endDate: '',
    currentlyWorking: false,
    links: [],
    reportedMetrics: [
      { figure: '0 → 5K+', detail: 'Followers' },
      { figure: '1M+', detail: 'Reach' },
    ],
    reportedNote:
      'Reported results as shared for this social page, presented transparently rather than as independently verified analytics.',
    hasArchivePreview: false,
    published: true,
    order: 4,
  },
  {
    slug: 'jecrc-photography-club',
    organization: 'Official Photography Club of JECRC University',
    role: 'Core Team Member',
    eyebrow: 'CAMPUS INVOLVEMENT · JAIPUR, RAJASTHAN',
    description:
      'Campus community involvement as a Core Team Member of JECRC University’s official Photography Club in Jaipur, Rajasthan.',
    highlights: [
      'Role: Core Team Member',
      'Organisation: Official Photography Club of JECRC University',
      'Location: Jaipur, Rajasthan',
    ],
    startDate: '2024',
    endDate: '',
    currentlyWorking: true,
    links: [],
    reportedMetrics: [],
    reportedNote: '',
    hasArchivePreview: false,
    published: true,
    order: 5,
  },
];

const DEFAULT_SKILL_SEED = [
  {
    slug: 'photography',
    title: 'Photography & Visual Creation',
    kicker: 'VISUAL CRAFT',
    description:
      'Framing live performances, commercial subjects, portraits and spaces with consistent post-production.',
    route: '/photography',
    routeLabel: 'PHOTOGRAPHY ARCHIVE',
    order: 1,
    skills: [
      { name: 'Professional Photography', proficiency: 'Advanced' },
      { name: 'Concert Photography', proficiency: 'Advanced' },
      { name: 'Product Photography', proficiency: 'Proficient' },
      { name: 'Portrait Photography', proficiency: 'Proficient' },
      { name: 'Real Estate Photography', proficiency: 'Proficient' },
      { name: 'Visual Storytelling', proficiency: 'Advanced' },
      { name: 'Photo Editing', proficiency: 'Advanced' },
      { name: 'Adobe Lightroom', proficiency: 'Advanced', isCoreTool: true, toolScope: 'CREATIVE SUITE' },
      { name: 'Adobe Photoshop', proficiency: 'Proficient', isCoreTool: true, toolScope: 'CREATIVE SUITE' },
    ],
  },
  {
    slug: 'social-media',
    title: 'Social Media & Content',
    kicker: 'DIGITAL COMMUNICATION',
    description:
      'Connecting creative output with audience clarity through planning, channel consistency and active engagement.',
    route: '/social-media',
    routeLabel: 'SOCIAL MEDIA WORK',
    order: 2,
    skills: [
      { name: 'Social Media Management', proficiency: 'Advanced' },
      { name: 'Content Planning', proficiency: 'Advanced' },
      { name: 'Content Strategy', proficiency: 'Proficient' },
      { name: 'Instagram Management', proficiency: 'Advanced' },
      { name: 'Community Engagement', proficiency: 'Proficient' },
      { name: 'Audience Understanding', proficiency: 'Proficient' },
      { name: 'Digital Communication', proficiency: 'Proficient' },
    ],
  },
  {
    slug: 'video-editing',
    title: 'Video & Editing',
    kicker: 'MOTION & SEQUENCE',
    description:
      'Editing short-form reels, event recaps and paced visual sequences shaped for modern social feeds.',
    route: '/videography',
    routeLabel: 'VIDEOGRAPHY WORK',
    order: 3,
    skills: [
      { name: 'Video Editing', proficiency: 'Proficient' },
      { name: 'Adobe Premiere Pro', proficiency: 'Proficient', isCoreTool: true, toolScope: 'CREATIVE SUITE' },
      { name: 'Short-form Content', proficiency: 'Proficient' },
      { name: 'Reels & Event Recaps', proficiency: 'Proficient' },
      { name: 'Visual Sequencing', proficiency: 'Core' },
    ],
  },
  {
    slug: 'technology',
    title: 'Technology & Development',
    kicker: 'ENGINEERING & DATA',
    description:
      'Applying programming fundamentals, web interfaces, data workflows and machine learning libraries to practical builds.',
    route: '/tech',
    routeLabel: 'TECH & PROJECTS',
    order: 4,
    skills: [
      { name: 'C', proficiency: 'Core' },
      { name: 'C++', proficiency: 'Proficient' },
      { name: 'Python', proficiency: 'Advanced', isCoreTool: true, toolScope: 'CORE LANGUAGE' },
      { name: 'Java', proficiency: 'Core' },
      { name: 'HTML', proficiency: 'Proficient' },
      { name: 'CSS', proficiency: 'Proficient' },
      { name: 'JavaScript', proficiency: 'Proficient' },
      { name: 'React', proficiency: 'Proficient', isCoreTool: true, toolScope: 'WEB INTERFACE' },
      { name: 'Data Structures & Algorithms', proficiency: 'Core' },
      { name: 'Data Science', proficiency: 'Proficient' },
      { name: 'Machine Learning', proficiency: 'Proficient' },
      { name: 'Scikit-learn', proficiency: 'Proficient', isCoreTool: true, toolScope: 'MACHINE LEARNING' },
      { name: 'Pandas', proficiency: 'Proficient', isCoreTool: true, toolScope: 'DATA ANALYSIS' },
      { name: 'NumPy', proficiency: 'Proficient', isCoreTool: true, toolScope: 'NUMERICAL COMPUTING' },
      { name: 'Streamlit', proficiency: 'Proficient', isCoreTool: true, toolScope: 'DATA APPS' },
    ],
  },
];

const DEFAULT_SETTINGS = {
  key: 'main',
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

async function buildPhotoSeedRecords() {
  const rawJson = await fs.readFile(MANIFEST_PATH, 'utf8');
  const manifest = JSON.parse(rawJson);
  const entries = Array.isArray(manifest?.photos) ? manifest.photos : [];
  const usedIds = new Set();

  return entries.map((entry, idx) => {
    const known = KNOWN_PHOTO_METADATA[entry.filename];
    const photoId =
      known && !usedIds.has(known.id) ? known.id : `photo-${idx + 1}`;
    usedIds.add(photoId);

    const series = known?.series || entry.subcategory;
    const artists =
      FILENAME_ARTISTS[entry.filename] || SERIES_DEFAULT_ARTISTS[series] || [];
    const artistNames = artists
      .map((artistId) => ARTIST_BY_ID.get(artistId)?.name)
      .filter(Boolean);

    return {
      photoId,
      filename: entry.filename,
      src: `/portfolio-assets/photography/${entry.relativePath}`,
      storageProvider: 'local',
      title: known?.title || entry.filename.replace(/\.[^.]+$/, ''),
      series,
      subjectCaption: formatArtistNames(artistNames),
      artists,
      artistNames,
      category: entry.category,
      subcategory: entry.subcategory,
      archiveCategory: resolveArchiveCategory({
        category: entry.category,
        subcategory: entry.subcategory,
        artists,
      }),
      width: known?.width ?? entry.width ?? null,
      height: known?.height ?? entry.height ?? null,
      featured: Boolean(known?.featured),
      published: true,
      order: known?.order ?? idx + 1,
    };
  });
}

/**
 * Seeds initial verified portfolio content into MongoDB idempotently.
 */
export async function seedInitialPortfolioData({ force = false } = {}) {
  const summary = {
    alreadySeeded: false,
    photos: 0,
    socialProjects: 0,
    videoProjects: 0,
    techProjects: 0,
    experiences: 0,
    skillCategories: 0,
    skills: 0,
    settings: 0,
  };

  if (!force) {
    const existingMarker = await SeedMeta.findOne({ key: SEED_KEY }).lean();
    if (existingMarker) {
      summary.alreadySeeded = true;
      return summary;
    }
  }

  if ((await Photo.countDocuments()) === 0) {
    const photoDocs = await buildPhotoSeedRecords();
    if (photoDocs.length > 0) {
      await Photo.insertMany(photoDocs);
      summary.photos = photoDocs.length;
    }
  }

  if ((await SocialProject.countDocuments()) === 0) {
    await SocialProject.insertMany(DEFAULT_SOCIAL_PROJECTS);
    summary.socialProjects = DEFAULT_SOCIAL_PROJECTS.length;
  }

  if ((await VideoProject.countDocuments()) === 0) {
    await VideoProject.insertMany(DEFAULT_VIDEO_PROJECTS);
    summary.videoProjects = DEFAULT_VIDEO_PROJECTS.length;
  }

  if ((await TechProject.countDocuments()) === 0) {
    await TechProject.insertMany(DEFAULT_TECH_PROJECTS);
    summary.techProjects = DEFAULT_TECH_PROJECTS.length;
  }

  if ((await Experience.countDocuments()) === 0) {
    await Experience.insertMany(DEFAULT_EXPERIENCES);
    summary.experiences = DEFAULT_EXPERIENCES.length;
  }

  if ((await SkillCategory.countDocuments()) === 0) {
    for (const catDef of DEFAULT_SKILL_SEED) {
      const createdCat = await SkillCategory.create({
        slug: catDef.slug,
        title: catDef.title,
        kicker: catDef.kicker,
        description: catDef.description,
        route: catDef.route,
        routeLabel: catDef.routeLabel,
        published: true,
        order: catDef.order,
      });
      summary.skillCategories += 1;

      const skillDocs = catDef.skills.map((skill, idx) => ({
        name: skill.name,
        categoryId: createdCat._id,
        proficiency: skill.proficiency || '',
        isCoreTool: Boolean(skill.isCoreTool),
        toolScope: skill.toolScope || '',
        published: true,
        order: idx + 1,
      }));

      await Skill.insertMany(skillDocs);
      summary.skills += skillDocs.length;
    }
  }

  if ((await WebsiteSetting.countDocuments({ key: 'main' })) === 0) {
    await WebsiteSetting.create(DEFAULT_SETTINGS);
    summary.settings = 1;
  }

  await SeedMeta.updateOne(
    { key: SEED_KEY },
    { $setOnInsert: { key: SEED_KEY, completedAt: new Date() } },
    { upsert: true }
  );

  return summary;
}
