/**
 * Media storage abstraction layer.
 *
 * Current infrastructure uses local static portfolio assets (`/portfolio-assets/...`)
 * plus validated external HTTPS URLs. Persistent binary uploads from deployed environments
 * should not write to ephemeral server disks and should plug a cloud storage adapter here
 * (for example Cloudinary or S3/R2) once approved and configured.
 */

const SAFE_EXTERNAL_URL_PATTERN = /^https?:\/\/[^\s<>"']+$/i;
const SAFE_LOCAL_ASSET_PATH_PATTERN = /^\/portfolio-assets\/[a-zA-Z0-9._\-\/]+$/;

export function getMediaStorageCapabilities() {
  return {
    activeProvider: 'local-static',
    persistentUploadsEnabled: false,
    cloudProviderConfigured: false,
    supportedModes: ['local-asset-path', 'external-https-url'],
    notice:
      'Existing bundled assets under /portfolio-assets/* are preserved. Direct persistent file uploads require configuring an approved cloud object storage provider (e.g., Cloudinary or S3/R2).',
  };
}

export function classifyMediaSource(src, fallbackProvider = 'local') {
  const trimmed = typeof src === 'string' ? src.trim() : '';
  if (!trimmed) {
    return { valid: false, provider: 'placeholder', reason: 'Empty media path' };
  }

  if (SAFE_LOCAL_ASSET_PATH_PATTERN.test(trimmed) && !trimmed.includes('..')) {
    return { valid: true, provider: 'local', normalizedSrc: trimmed };
  }

  if (SAFE_EXTERNAL_URL_PATTERN.test(trimmed)) {
    return { valid: true, provider: 'external-url', normalizedSrc: trimmed };
  }

  return {
    valid: false,
    provider: fallbackProvider,
    reason: 'Media path must be a /portfolio-assets/... path or a valid http(s):// URL.',
  };
}
