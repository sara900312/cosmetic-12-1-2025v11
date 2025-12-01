/**
 * Generate a simple slug from product name
 * Used for quick slug generation during imports
 * @param {string} name - Product name in English or Arabic
 * @returns {string} URL-safe slug
 */
export const generateProductSlug = (name) => {
  if (!name) return 'product';

  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s\u0600-\u06FF-]/g, '') // Keep Arabic chars, numbers, hyphens
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .replace(/^-|-$/g, '') // Remove leading/trailing hyphens
    .slice(0, 100); // Limit length
};

export default {
  generateProductSlug,
};
