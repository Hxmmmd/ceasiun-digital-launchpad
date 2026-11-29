/** Shared Graph API version/configuration for all Meta channel adapters. */
const VERSION_PATTERN = /^v\d+\.\d+$/

export function getMetaGraphApiVersion(
  configuredVersion = process.env.META_GRAPH_API_VERSION,
): string {
  const version = configuredVersion?.trim() || 'v27.0'
  if (!VERSION_PATTERN.test(version)) {
    throw new Error('META_GRAPH_API_VERSION must use the format v27.0')
  }
  return version
}

export function metaGraphApiBase(
  host = 'graph.facebook.com',
  version = getMetaGraphApiVersion(),
): string {
  if (!/^(graph\.facebook\.com|graph\.instagram\.com)$/.test(host)) {
    throw new Error('Unsupported Meta Graph API host')
  }
  if (!VERSION_PATTERN.test(version)) {
    throw new Error('Meta Graph API version must use the format v27.0')
  }
  return `https://${host}/${version}`
}
