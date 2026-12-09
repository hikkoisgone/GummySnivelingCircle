const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.server.enhanceMiddleware = (metroMiddleware) => {
  return (req, res, next) => {
    const requestUrl = new URL(req.url || '/', 'http://localhost');
    const platformHeader = req.headers['expo-platform'];
    const requestedPlatform = requestUrl.searchParams.get('platform');
    const accept = String(req.headers.accept || '').toLowerCase();
    const userAgent = String(req.headers['user-agent'] || '');
    const isManifestPath =
      requestUrl.pathname === '/' || requestUrl.pathname === '/manifest';

    if (isManifestPath && accept.includes('multipart/mixed')) {
      req.headers.accept = 'application/json';
    }

    const effectiveAccept = String(req.headers.accept || '').toLowerCase();
    const isExpoManifestRequest =
      Boolean(req.headers['expo-protocol-version']) ||
      effectiveAccept.includes('application/json') ||
      /expo(\s|go|\/)/i.test(userAgent);

    // Expo Go requests native bundles with multipart/mixed in its Accept header,
    // but it expects the single JavaScript bundle returned by this workflow.
    // Keep the override scoped to bundle requests so Metro's normal web and
    // development responses are unaffected.
    if (
      requestUrl.pathname.endsWith('.bundle') &&
      accept.includes('multipart/mixed')
    ) {
      req.headers.accept = 'application/javascript';
    }

    if (
      isManifestPath &&
      !platformHeader &&
      !requestedPlatform &&
      isExpoManifestRequest
    ) {
      const platform = /android/i.test(userAgent) ? 'android' : 'ios';
      res.writeHead(302, { Location: `${requestUrl.pathname}?platform=${platform}` });
      res.end();
      return;
    }

    return metroMiddleware(req, res, next);
  };
};

module.exports = config;
