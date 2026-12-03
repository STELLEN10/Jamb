// Public browser configuration helper for KG JAMB STUDY.
// Reads Supabase URL and anon/publishable key from environment variables only.
// Never hardcode API keys or secrets in client source files.

export function isValidSupabaseUrl(value) {
  const s = String(value || '').trim();
  return (
    s.startsWith('https://') &&
    !s.includes('MY_') &&
    !s.includes('ADD_') &&
    !s.includes('YOUR_')
  );
}

export function isValidSupabaseKey(value) {
  const s = String(value || '').trim();
  return (
    s.length >= 16 &&
    !s.includes('MY_') &&
    !s.includes('ADD_') &&
    !s.includes('YOUR_')
  );
}

function readViteBuildEnv() {
  try {
    const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : null;
    if (!env) return { url: '', anonKey: '' };
    return {
      url: typeof env.VITE_SUPABASE_URL === 'string' ? env.VITE_SUPABASE_URL.trim() : '',
      anonKey: typeof env.VITE_SUPABASE_ANON_KEY === 'string' ? env.VITE_SUPABASE_ANON_KEY.trim() : ''
    };
  } catch {
    return { url: '', anonKey: '' };
  }
}

export function resolveSupabaseConfigPure({ envConfig = {}, runtimeConfig = {} } = {}) {
  const url = String(envConfig?.url || runtimeConfig?.supabaseUrl || '').trim();
  const anonKey = String(envConfig?.anonKey || runtimeConfig?.supabaseAnonKey || '').trim();
  const isConfigured = isValidSupabaseUrl(url) && isValidSupabaseKey(anonKey);
  return {
    url: isConfigured ? url : '',
    anonKey: isConfigured ? anonKey : '',
    isConfigured
  };
}

export async function createConfiguredSupabaseClient() {
  const envConfig = readViteBuildEnv();
  let resolved = resolveSupabaseConfigPure({ envConfig });

  if (!resolved.isConfigured && typeof fetch === 'function') {
    try {
      const res = await fetch('/api/config', { headers: { Accept: 'application/json' } });
      const contentType = res.headers?.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const runtimeConfig = await res.json();
        resolved = resolveSupabaseConfigPure({ envConfig, runtimeConfig });
      }
    } catch {
      // Offline / static host without backend config endpoint — run in local study mode.
    }
  }

  if (!resolved.isConfigured) return null;
  if (typeof window === 'undefined' || !window.supabase?.createClient) return null;

  try {
    return window.supabase.createClient(resolved.url, resolved.anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      }
    });
  } catch {
    return null;
  }
}
