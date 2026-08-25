import { Player } from '../types';

const CACHE_KEY = 'football_player_images_cache_v2';
const memoryCache = new Map<string, string>();

// Initialize memory cache from localStorage
if (typeof window !== 'undefined') {
  try {
    const stored = localStorage.getItem(CACHE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      Object.entries(parsed).forEach(([k, v]) => {
        if (typeof v === 'string') {
          memoryCache.set(k, v);
        }
      });
    }
  } catch (e) {
    // Ignore storage errors
  }
}

function saveCache(key: string, url: string) {
  memoryCache.set(key, url);
  if (typeof window !== 'undefined') {
    try {
      const obj: Record<string, string> = {};
      memoryCache.forEach((v, k) => {
        obj[k] = v;
      });
      localStorage.setItem(CACHE_KEY, JSON.stringify(obj));
    } catch (e) {
      // Ignore quota errors
    }
  }
}

/**
 * Searches and resolves a real live player photo online via our dedicated server endpoint
 */
export async function searchPlayerImageOnline(player: Player): Promise<string | null> {
  if (!player || !player.name) return null;

  // Check if browser is online
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return null;
  }

  const key = (player.name + '_' + (player.arabicName || '')).toLowerCase().trim();

  if (memoryCache.has(key)) {
    return memoryCache.get(key) || null;
  }

  try {
    const params = new URLSearchParams({
      name: player.name,
      arabicName: player.arabicName || '',
    });

    const res = await fetch(`/api/player-image?${params.toString()}`);
    if (!res.ok) return null;

    const data = await res.json();
    if (data && data.success && data.imageUrl) {
      saveCache(key, data.imageUrl);
      return data.imageUrl;
    }
  } catch (err) {
    console.warn(`[Image Search] Failed to fetch image online for ${player.name}:`, err);
  }

  return null;
}

/**
 * Normalizes an image URL to ensure high reliability (routing wikimedia thumbs via proxy)
 */
export function getOptimizedImageUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;

  // If already proxied or local
  if (url.startsWith('/api/image-proxy') || url.startsWith('data:') || url.startsWith('/')) {
    return url;
  }

  // If from upload.wikimedia.org, route through proxy to prevent 429/403/Referer blocking
  if (url.includes('upload.wikimedia.org') || url.includes('wikipedia.org')) {
    return `/api/image-proxy?url=${encodeURIComponent(url)}`;
  }

  return url;
}
