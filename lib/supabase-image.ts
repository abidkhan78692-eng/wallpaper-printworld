// lib/supabase-image.ts
export function getOptimizedSupabaseImage(
  path: string,
  options: {
    width?: number;
    height?: number;
    quality?: number;
  } = {}
) {
  const { width = 1920, quality = 75 } = options;
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const bucketName = 'product-images';
  
  // Extract filename from full URL if needed
  const filename = path.includes('product-images/') 
    ? path.split('product-images/')[1] 
    : path;
  
  // Use Supabase's image transformation
  return `${supabaseUrl}/storage/v1/render/image/public/${bucketName}/${filename}?width=${width}&quality=${quality}`;
}