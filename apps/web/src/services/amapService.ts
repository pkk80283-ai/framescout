/**
 * Check if AMap (高德地图) JS API is available.
 */
export function isAMapAvailable(): boolean {
  return typeof window !== 'undefined' && 'AMap' in window;
}

/**
 * Get AMap API Key from env
 */
export function getAMapKey(): string | undefined {
  return import.meta.env.VITE_AMAP_KEY;
}

/**
 * Dynamically load AMap JS API script.
 * Returns a promise that resolves when AMap is ready.
 */
export function loadAMap(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (isAMapAvailable()) {
      resolve();
      return;
    }

    const key = getAMapKey();
    if (!key) {
      reject(new Error('VITE_AMAP_KEY not set'));
      return;
    }

    const script = document.createElement('script');
    script.src = `https://webapi.amap.com/v=2.0&key=${key}`;
    script.async = true;
    script.onload = () => {
      // Wait for AMap to be fully initialized
      const checkReady = () => {
        if (isAMapAvailable()) {
          resolve();
        } else {
          setTimeout(checkReady, 100);
        }
      };
      checkReady();
    };
    script.onerror = () => reject(new Error('Failed to load AMap script'));
    document.head.appendChild(script);
  });
}
