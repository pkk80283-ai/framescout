export function getConfiguredApiBaseUrl(): string | null {
  const value = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '');
  return value || null;
}

export function buildApiUrl(path: string): string {
  const baseUrl = getConfiguredApiBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return baseUrl ? `${baseUrl}${normalizedPath}` : normalizedPath;
}
