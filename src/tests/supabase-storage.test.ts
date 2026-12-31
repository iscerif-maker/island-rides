import { describe, it, expect } from "bun:test";
import {
  getPublicStorageUrl,
  getSupabaseConfig,
  saveSupabaseConfig,
  isSupabaseConfigured,
  SupabaseConfig
} from "../utils/supabaseStorage";
import { formatBytes } from "../utils/imageCompressor";

describe("Supabase Storage & Compression Invariants", () => {
  it("formats bytes accurately for upload progress feedback", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(1024)).toBe("1 KB");
    expect(formatBytes(1024 * 1024)).toBe("1 MB");
    expect(formatBytes(8.5 * 1024 * 1024)).toBe("8.5 MB");
  });

  it("constructs valid Supabase public storage CDN URLs", () => {
    const config: SupabaseConfig = {
      url: "https://xyzproject.supabase.co",
      anonKey: "mock-anon-key-123",
      bucket: "restaurant-assets"
    };

    const publicUrl = getPublicStorageUrl(config.bucket, "dishes/snapper_123.webp", config);
    expect(publicUrl).toBe(
      "https://xyzproject.supabase.co/storage/v1/object/public/restaurant-assets/dishes/snapper_123.webp"
    );

    // Handles trailing slashes gracefully
    const trailingSlashConfig: SupabaseConfig = {
      url: "https://xyzproject.supabase.co///",
      anonKey: "mock-anon-key-123",
      bucket: "restaurant-assets"
    };
    const publicUrl2 = getPublicStorageUrl(
      trailingSlashConfig.bucket,
      "/dishes/snapper_123.webp",
      trailingSlashConfig
    );
    expect(publicUrl2).toBe(
      "https://xyzproject.supabase.co/storage/v1/object/public/restaurant-assets/dishes/snapper_123.webp"
    );
  });

  it("manages Supabase configuration persistence", () => {
    const testConfig: SupabaseConfig = {
      url: "https://island-eats.supabase.co",
      anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      bucket: "restaurant-assets"
    };

    saveSupabaseConfig(testConfig);
    const retrieved = getSupabaseConfig();

    expect(retrieved.url).toBe("https://island-eats.supabase.co");
    expect(retrieved.anonKey).toBe("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...");
    expect(retrieved.bucket).toBe("restaurant-assets");
    expect(isSupabaseConfigured()).toBe(true);
  });
});
