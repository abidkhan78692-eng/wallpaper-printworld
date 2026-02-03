// lib/image-utils.ts

/**
 * Optimizes image URLs, especially for Supabase Storage
 * Uses Supabase's built-in image transformation API to reduce load times
 */
export function getOptimizedImageUrl(
  url: string | null | undefined,
  options: {
    width?: number;
    height?: number;
    quality?: number;
    resize?: 'cover' | 'contain' | 'fill';
  } = {}
): string {
  const {
    width = 800,
    quality = 80,
    resize = 'cover',
  } = options;

  // Return placeholder if no URL
  if (!url) {
    return "/images/placeholder.png";
  }

  // If it's not an HTTP URL, assume it's a local path
  if (!url.startsWith("http")) {
    return url.startsWith("/") ? url : `/images/${url}`;
  }

  // Optimize Supabase Storage URLs
  if (url.includes("supabase.co/storage/v1/object/public/")) {
    // Replace object endpoint with render endpoint for transformation
    const transformUrl = url.replace(
      "/storage/v1/object/public/",
      "/storage/v1/render/image/public/"
    );

    // Build query parameters
    const params = new URLSearchParams();
    params.set("width", width.toString());
    params.set("quality", quality.toString());
    params.set("resize", resize);

    if (options.height) {
      params.set("height", options.height.toString());
    }

    return `${transformUrl}?${params.toString()}`;
  }

  // Return original URL for other hosts (they go through Next.js optimization)
  return url;
}

/**
 * Generates a tiny blur placeholder for better UX
 */
export const BLUR_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";

/**
 * Preloads critical images for better performance
 */
export function preloadImage(src: string): void {
  if (typeof window === 'undefined') return;
  
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.href = src;
  document.head.appendChild(link);
}

/**
 * Validates if an image URL is accessible
 */
export async function validateImageUrl(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { method: 'HEAD' });
    return response.ok;
  } catch {
    return false;
  }
}