/**
 * Format distance for display
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}

/**
 * Format duration for display
 */
export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}秒`;
  }
  if (seconds < 3600) {
    return `${Math.round(seconds / 60)}分钟`;
  }
  const hours = Math.floor(seconds / 3600);
  const mins = Math.round((seconds % 3600) / 60);
  if (mins === 0) return `${hours}小时`;
  return `${hours}小时${mins}分钟`;
}

/**
 * Get mode label in Chinese
 */
export function getModeLabel(mode: 'walking' | 'transit' | 'driving'): string {
  const labels: Record<string, string> = {
    walking: '步行',
    transit: '公共交通',
    driving: '驾车',
  };
  return labels[mode];
}

/**
 * Get mode icon (emoji)
 */
export function getModeIcon(mode: 'walking' | 'transit' | 'driving'): string {
  const icons: Record<string, string> = {
    walking: '🚶',
    transit: '🚇',
    driving: '🚗',
  };
  return icons[mode];
}
