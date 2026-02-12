// lib/slug.ts

/**
 * Generate a URL-friendly slug from product name and ID
 * Format: product-name-123
 */
export function generateProductSlug(name: string, id: string | number): string {
    const slug = name
        .toLowerCase()
        .trim()
        // Replace Arabic characters with Latin equivalents (basic)
        .replace(/\s+/g, '-')           // Replace spaces with dashes
        .replace(/[^\u0600-\u06FF\w\-]/g, '') // Keep Arabic, alphanumeric, and dashes
        .replace(/--+/g, '-')           // Replace multiple dashes with single
        .replace(/^-+/, '')             // Remove leading dashes
        .replace(/-+$/, '');            // Remove trailing dashes

    return `${slug}-${id}`;
}

/**
 * Extract the product ID from a slug
 * Format expected: product-name-123
 */
export function extractIdFromSlug(slug: string): string | null {
    const lastDashIndex = slug.lastIndexOf('-');

    if (lastDashIndex === -1) {
        return null;
    }

    const id = slug.substring(lastDashIndex + 1);

    // Verify it's a valid number
    if (!/^\d+$/.test(id)) {
        return null;
    }

    return id;
}

/**
 * Generate product URL with slug
 */
export function getProductUrl(name: string, id: string | number): string {
    return `/products/${generateProductSlug(name, id)}`;
}
