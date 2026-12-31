// ---------------------------------------------------------------------------
// EDIT THIS FILE to change server details, staff access and store info.
// ---------------------------------------------------------------------------
export const SERVER = {
  name: 'Koombiyo City Roleplay',
  shortName: 'Koombiyo City',
  tagline: 'Live the Colombo Life...',
  ip: 'play.koombiyocity.lk',
  version: 'Java 1.20.1',
  edition: 'Java Edition',
  region: 'Colombo, Sri Lanka',
  season: 'Season 01',
  discord: 'https://discord.gg/SeyQfKuUYX',
  youtube: 'https://youtube.com/@koombiyocity',
  tiktok: 'https://tiktok.com/@koombiyocity',
  instagram: 'https://instagram.com/koombiyocity',
};

// Staff access.
// - Cloud mode (Firebase configured below): the console is protected by Google sign-in.
//   Only these Google accounts can enter, and the same list is enforced by Firestore rules.
// - Local mode (Firebase not configured): a browser-only demo gate with this passcode.
export const ADMIN = {
  emails: ['passakasan46@gmail.com'],
  passcode: 'koombiyo2026',
};

// Firebase web app config (Project settings → Your apps → Web app → SDK setup).
// Leave empty to run the site in local demo mode (data stays in this browser only).
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCojvOSKQrPiP62fy_fQlzo3OBQnxIdlR8',
  authDomain: 'koombiyo-city-rp.firebaseapp.com',
  projectId: 'koombiyo-city-rp',
  storageBucket: 'koombiyo-city-rp.firebasestorage.app',
  messagingSenderId: '13132010973',
  appId: '1:13132010973:web:c4451bfb32e41792005234',
};

// Optional: Discord webhook URL — new whitelist applications are also posted there.
export const WHITELIST_WEBHOOK_URL = '';

// Store payment details shown to customers after they place an order.
export const STORE_PAYMENT = {
  method: 'Bank transfer / eZ Cash',
  bank: 'Your Bank — Placeholder',
  accountName: 'Koombiyo City Roleplay',
  accountNumber: '0000 0000 0000 0000',
  note: 'Send the slip to staff on Discord (open a ticket) with your order reference. Your perks are delivered in-game within 24 hours of payment.',
};

export const ASSET_BASE = import.meta.env.BASE_URL;
export const asset = (path: string) => `${ASSET_BASE}${path.replace(/^\/+/, '')}`;
