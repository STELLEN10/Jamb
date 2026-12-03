// Pure URL route parsing and path builders for '/', '/admin', and '/collector'.

export const APP_ROUTES = Object.freeze({
  STUDENT: 'student',
  ADMIN: 'admin',
  COLLECTOR: 'collector'
});

export function parseAppRoute(pathname = '/', search = '') {
  const cleanPath = String(pathname || '/').replace(/\/+$/, '').toLowerCase() || '/';
  if (cleanPath === '/admin' || cleanPath.endsWith('/admin')) {
    return APP_ROUTES.ADMIN;
  }
  if (cleanPath === '/collector' || cleanPath.endsWith('/collector')) {
    return APP_ROUTES.COLLECTOR;
  }
  try {
    const params = new URLSearchParams(String(search || ''));
    const q = String(params.get('workspace') || '').trim().toLowerCase();
    if (q === 'admin') return APP_ROUTES.ADMIN;
    if (q === 'collector') return APP_ROUTES.COLLECTOR;
  } catch {
    // Ignore invalid query strings.
  }
  return APP_ROUTES.STUDENT;
}

export function buildRoutePath(routeName) {
  if (routeName === APP_ROUTES.ADMIN) return '/admin';
  if (routeName === APP_ROUTES.COLLECTOR) return '/collector';
  return '/';
}
