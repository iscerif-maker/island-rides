/**
 * Lightweight, Zero-Dependency Supabase Storage REST Client
 * Communicates directly with Supabase Storage (/storage/v1/object/*)
 * without the 100KB+ @supabase/supabase-js library.
 */

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  bucket: string;
}

const STORAGE_CONFIG_KEY = "island_eats_supabase_config";
const DEFAULT_BUCKET = "restaurant-assets";

let memoryConfig: SupabaseConfig | null = null;

export function getSupabaseConfig(): SupabaseConfig {
  if (memoryConfig) return memoryConfig;

  if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
    try {
      const saved = localStorage.getItem(STORAGE_CONFIG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.url && parsed.anonKey) {
          return {
            url: parsed.url.replace(/\/+$/, ""),
            anonKey: parsed.anonKey,
            bucket: parsed.bucket || DEFAULT_BUCKET
          };
        }
      }
    } catch (e) {
      console.warn("Could not read saved Supabase config", e);
    }
  }

  // Fallback to Vite environment variables
  const envUrl = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SUPABASE_URL || "";
  const envKey = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SUPABASE_ANON_KEY || "";
  const envBucket =
    (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SUPABASE_STORAGE_BUCKET || DEFAULT_BUCKET;

  return {
    url: envUrl.replace(/\/+$/, ""),
    anonKey: envKey,
    bucket: envBucket
  };
}

export function saveSupabaseConfig(config: SupabaseConfig): void {
  const sanitized: SupabaseConfig = {
    url: config.url.replace(/\/+$/, ""),
    anonKey: config.anonKey.trim(),
    bucket: config.bucket.trim() || DEFAULT_BUCKET
  };
  memoryConfig = sanitized;

  if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(sanitized));
    } catch (e) {
      console.error("Could not save Supabase config to localStorage", e);
    }
  }
}

export function isSupabaseConfigured(): boolean {
  const config = getSupabaseConfig();
  return Boolean(config.url && config.anonKey);
}

export function getPublicStorageUrl(
  bucket: string,
  filePath: string,
  config: SupabaseConfig = getSupabaseConfig()
): string {
  const cleanUrl = config.url.replace(/\/+$/, "");
  const cleanPath = filePath.replace(/^\/+/, "");
  return `${cleanUrl}/storage/v1/object/public/${bucket}/${cleanPath}`;
}

export interface UploadResult {
  publicUrl: string;
  path: string;
  error?: string;
}

export async function uploadImageToSupabase(
  fileOrBlob: Blob | File,
  folder: "dishes" | "restaurants" = "dishes",
  filenamePrefix: string = "img"
): Promise<UploadResult> {
  const config = getSupabaseConfig();

  if (!config.url || !config.anonKey) {
    throw new Error(
      "Supabase credentials not configured. Please set your Project URL and Anon Key."
    );
  }

  const cleanUrl = config.url.replace(/\/+$/, "");
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 7);
  const ext = fileOrBlob.type === "image/webp" ? "webp" : "jpg";
  const filePath = `${folder}/${filenamePrefix}_${timestamp}_${randomStr}.${ext}`;
  const uploadEndpoint = `${cleanUrl}/storage/v1/object/${config.bucket}/${filePath}`;

  const headers: Record<string, string> = {
    apikey: config.anonKey,
    Authorization: `Bearer ${config.anonKey}`,
    "Content-Type": fileOrBlob.type || "image/webp",
    "x-upsert": "true"
  };

  const response = await fetch(uploadEndpoint, {
    method: "POST",
    headers,
    body: fileOrBlob
  });

  if (!response.ok) {
    const errorBody = await response.text();
    let message = `Upload failed (HTTP ${response.status})`;
    try {
      const parsed = JSON.parse(errorBody);
      if (parsed.message) message = parsed.message;
      if (parsed.error) message = parsed.error;
    } catch {
      if (errorBody) message = errorBody;
    }

    if (response.status === 404) {
      message = `Bucket "${config.bucket}" not found. Please create it in your Supabase Dashboard or run supabase-setup.sql.`;
    } else if (response.status === 403 || response.status === 401) {
      message = "Unauthorized. Please check your Supabase Anon Key and Storage RLS Policies.";
    }

    throw new Error(message);
  }

  const publicUrl = getPublicStorageUrl(config.bucket, filePath, config);

  return {
    publicUrl,
    path: filePath
  };
}

export async function testSupabaseConnection(config: SupabaseConfig): Promise<{
  ok: boolean;
  message: string;
}> {
  if (!config.url || !config.anonKey) {
    return { ok: false, message: "URL and Anon Key are required." };
  }

  const cleanUrl = config.url.replace(/\/+$/, "");
  const endpoint = `${cleanUrl}/storage/v1/bucket`;

  try {
    const res = await fetch(endpoint, {
      method: "GET",
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`
      }
    });

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return { ok: false, message: "Invalid API Key or unauthorized access." };
      }
      return { ok: false, message: `Server returned HTTP ${res.status}` };
    }

    const buckets = await res.json();
    const hasTargetBucket = Array.isArray(buckets) && buckets.some((b) => b.id === config.bucket || b.name === config.bucket);

    if (hasTargetBucket) {
      return { ok: true, message: `Connected successfully! Bucket "${config.bucket}" found.` };
    } else {
      return {
        ok: true,
        message: `Connected! Note: Bucket "${config.bucket}" was not found yet in the list. Run supabase-setup.sql to create it.`
      };
    }
  } catch (err: unknown) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Network error reaching Supabase URL."
    };
  }
}
