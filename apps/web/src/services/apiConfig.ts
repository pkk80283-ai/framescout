export function getConfiguredApiBaseUrl(): string | null {
  const value = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '');
  return value || null;
}

export function buildApiUrl(path: string): string {
  const baseUrl = getConfiguredApiBaseUrl();
  if (!baseUrl) throw new Error('VITE_API_BASE_URL is not configured');
  return `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
}
