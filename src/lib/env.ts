// Optional build-time public configuration. Never pass `import.meta.env` whole to anything.
export function getApiUrl(): string | undefined {
  const raw = import.meta.env.VITE_API_URL?.trim();
  return raw ? raw.replace(/\/+$/, "") : undefined;
}
