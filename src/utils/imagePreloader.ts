// Fast image caching and preloader utility
import { INITIAL_PLAYERS, MYSTERY_PLAYERS } from '../data/playersData';
import { Player } from '../types';
import { getOptimizedImageUrl, searchPlayerImageOnline } from './imageSearch';

const preloadedCache = new Set<string>();

/**
 * Preloads an individual image URL so browser caches it immediately
 */
export function preloadImage(rawUrl: string | undefined): Promise<void> {
  const url = getOptimizedImageUrl(rawUrl);
  if (!url || preloadedCache.has(url)) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      preloadedCache.add(url);
      resolve();
    };
    img.onerror = () => {
      // Resolve anyway so it never blocks
      resolve();
    };
    img.src = url;
  });
}

/**
 * Preload all player images in background with requestIdleCallback / microtasks
 */
export function preloadAllPlayersImages(): void {
  const allImages: (string | undefined)[] = [];

  INITIAL_PLAYERS.forEach((p) => {
    if (p.image) allImages.push(p.image);
  });

  Object.values(MYSTERY_PLAYERS).forEach((list) => {
    list.forEach((p) => {
      if (p.image) allImages.push(p.image);
    });
  });

  // Batch preloading to avoid overloading network in one frame
  let index = 0;
  function processBatch() {
    const batch = allImages.slice(index, index + 8);
    batch.forEach((url) => preloadImage(url));
    index += 8;

    if (index < allImages.length) {
      if ('requestIdleCallback' in window) {
        (window as any).requestIdleCallback(processBatch, { timeout: 1000 });
      } else {
        setTimeout(processBatch, 200);
      }
    }
  }

  if (typeof window !== 'undefined') {
    if ('requestIdleCallback' in window) {
      (window as any).requestIdleCallback(processBatch, { timeout: 500 });
    } else {
      setTimeout(processBatch, 100);
    }
  }
}

/**
 * Preload upcoming round players in auction immediately with high priority and resolve online
 */
export function preloadAuctionRounds(auctionPool: Player[]): void {
  if (!auctionPool || !Array.isArray(auctionPool)) return;
  auctionPool.forEach((p) => {
    if (p.image) preloadImage(p.image);
    if (p.counterpartFreePlayer?.image) preloadImage(p.counterpartFreePlayer.image);

    // If online, resolve and cache live image in advance
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      searchPlayerImageOnline(p);
      if (p.counterpartFreePlayer) {
        searchPlayerImageOnline(p.counterpartFreePlayer);
      }
    }
  });
}
