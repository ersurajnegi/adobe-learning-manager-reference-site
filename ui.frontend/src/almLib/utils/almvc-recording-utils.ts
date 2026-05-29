const ALMVC_CONNECTOR_ID = '20025';

export function isALMVC(vcConnectorId: string) {
  return String(vcConnectorId) === ALMVC_CONNECTOR_ID;
}

export function getVcProviderFromLocation(location: string) {
  if (!location) {
    return undefined;
  }
  try {
    return new URL(location).searchParams.get('vcProvider') || undefined;
  } catch (e) {
    const match = /[?&]vcProvider=([^&]+)/.exec(location);
    return match ? decodeURIComponent(match[1]) : undefined;
  }
}

export function resolveVcConnectorId(vcConnectorId: string | undefined, location: string) {
  if (vcConnectorId != null && vcConnectorId !== '') {
    return String(vcConnectorId);
  }
  return getVcProviderFromLocation(location);
}

export function buildRecordingLaunchUrl(
  recordingUrl: string,
  vcConnectorId: string,
  serverApiEndpoint: string
) {
  return (
    serverApiEndpoint +
    '/ctr/app/launchrecording?recordingUrl=' +
    encodeURIComponent(recordingUrl) +
    '&vcProvider=' +
    vcConnectorId
  );
}

export function normalizeRecordingUrl(
  url: string,
  vcConnectorId: string,
  serverApiEndpoint: string
) {
  if (!url) {
    return url;
  }
  return buildRecordingLaunchUrl(url, vcConnectorId, serverApiEndpoint);
}
