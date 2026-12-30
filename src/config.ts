// ---------------------------------------------------------------------------
// EDIT THIS FILE to change server placeholders, links, admin passcode, etc.
// ---------------------------------------------------------------------------
export const SERVER = {
  name: 'Koombiyo City Roleplay',
  shortName: 'Koombiyo City',
  tagline: 'Live the Colombo Life...',
  ip: 'play.koombiyocity.lk',
  bedrockPort: '19132',
  version: 'Java 1.21.x  •  Bedrock Ready',
  region: 'Colombo, Sri Lanka',
  season: 'Season 01',
  discord: 'https://discord.gg/koombiyocity',
  youtube: 'https://youtube.com/@koombiyocity',
  tiktok: 'https://tiktok.com/@koombiyocity',
  instagram: 'https://instagram.com/koombiyocity',
};

// Demo staff console passcode (front-end only — change it and see the note in README.md).
export const ADMIN = {
  passcode: 'koombiyo2026',
};

// Optional: paste a Discord webhook URL here to also forward whitelist applications
// to a channel. Leave empty to keep everything in this browser (demo mode).
export const WHITELIST_WEBHOOK_URL = '';

export const ASSET_BASE = import.meta.env.BASE_URL;
export const asset = (path: string) => `${ASSET_BASE}${path.replace(/^\/+/, '')}`;
