/**
 * Store Name Normalizer
 * Handles extraction of store names from various field formats and data structures
 * 
 * Supports multiple field formats:
 * - order.main_store_name
 * - order.assigned_store_name
 * - order.store_name
 * - order.store?.name
 * - order.store?.title
 * - order.store?.id
 * - order.stores[0]?.name
 */

/**
 * Normalize store name from various field formats
 * @param {Object|string|null|undefined} orderOrItem - Order object or individual item
 * @returns {string} Normalized store name with fallback to "متجر غير معروف"
 */
export function normalizeStoreName(orderOrItem) {
  // Handle null or undefined
  if (orderOrItem == null) {
    return 'متجر غير معروف';
  }

  // If it's already a string, return it if valid, else fallback
  if (typeof orderOrItem === 'string') {
    const trimmed = orderOrItem.trim();
    return isValidStoreName(trimmed) ? trimmed : 'متجر غير معروف';
  }

  // If it's an object, try multiple field formats in priority order
  if (typeof orderOrItem === 'object') {
    // Priority 1: main_store_name (most common in current system)
    if (orderOrItem.main_store_name && typeof orderOrItem.main_store_name === 'string') {
      const trimmed = orderOrItem.main_store_name.trim();
      if (isValidStoreName(trimmed)) {
        return trimmed;
      }
    }

    // Priority 2: assigned_store_name
    if (orderOrItem.assigned_store_name && typeof orderOrItem.assigned_store_name === 'string') {
      const trimmed = orderOrItem.assigned_store_name.trim();
      if (isValidStoreName(trimmed)) {
        return trimmed;
      }
    }

    // Priority 3: store_name
    if (orderOrItem.store_name && typeof orderOrItem.store_name === 'string') {
      const trimmed = orderOrItem.store_name.trim();
      if (isValidStoreName(trimmed)) {
        return trimmed;
      }
    }

    // Priority 4: store.name (nested object)
    if (orderOrItem.store && typeof orderOrItem.store === 'object') {
      if (orderOrItem.store.name && typeof orderOrItem.store.name === 'string') {
        const trimmed = orderOrItem.store.name.trim();
        if (isValidStoreName(trimmed)) {
          return trimmed;
        }
      }

      // Priority 5: store.title
      if (orderOrItem.store.title && typeof orderOrItem.store.title === 'string') {
        const trimmed = orderOrItem.store.title.trim();
        if (isValidStoreName(trimmed)) {
          return trimmed;
        }
      }

      // Priority 6: store.id
      if (orderOrItem.store.id && (typeof orderOrItem.store.id === 'string' || typeof orderOrItem.store.id === 'number')) {
        const storeId = String(orderOrItem.store.id).trim();
        if (isValidStoreName(storeId)) {
          return storeId;
        }
      }
    }

    // Priority 7: stores[0].name (array of stores)
    if (Array.isArray(orderOrItem.stores) && orderOrItem.stores.length > 0) {
      const firstStore = orderOrItem.stores[0];
      if (firstStore && firstStore.name && typeof firstStore.name === 'string') {
        const trimmed = firstStore.name.trim();
        if (isValidStoreName(trimmed)) {
          return trimmed;
        }
      }
    }

    // Priority 8: main_store (legacy format)
    if (orderOrItem.main_store && typeof orderOrItem.main_store === 'string') {
      const trimmed = orderOrItem.main_store.trim();
      if (isValidStoreName(trimmed)) {
        return trimmed;
      }
    }
  }

  // All attempts failed, return fallback
  return 'متجر غير معروف';
}

/**
 * Validate if store name is valid (not empty, not invalid placeholder)
 * @param {string} storeName - Store name to validate
 * @returns {boolean} True if store name is valid
 */
function isValidStoreName(storeName) {
  if (!storeName || typeof storeName !== 'string') {
    return false;
  }

  const trimmed = storeName.trim();

  // List of invalid placeholder store names
  const invalidNames = [
    '',
    'المتجر الرئيسي غير محدد',
    'المتجر الرئيسي',
    'غير محدد',
    'لا يوجد',
    'غير معروف',
    'متجر افتراضي',
    'null',
    'undefined',
    '{}',
    '[object Object]',
    'NaN',
    'false',
    'true'
  ];

  return trimmed.length > 0 && !invalidNames.includes(trimmed);
}

/**
 * Normalize store name and add it to order object
 * Returns a new object with normalized storeName field
 * @param {Object} order - Order object to normalize
 * @returns {Object} Order object with added/updated storeName field
 */
export function normalizeOrderStoreName(order) {
  if (!order || typeof order !== 'object') {
    return order;
  }

  return {
    ...order,
    storeName: normalizeStoreName(order)
  };
}

/**
 * Get debug information about store name extraction
 * Useful for troubleshooting store name issues
 * @param {Object|string} orderOrItem - Order or item object
 * @returns {Object} Debug information
 */
export function getStoreNameDebugInfo(orderOrItem) {
  const normalized = normalizeStoreName(orderOrItem);

  return {
    raw: orderOrItem,
    normalized,
    sources: {
      main_store_name: orderOrItem?.main_store_name,
      assigned_store_name: orderOrItem?.assigned_store_name,
      store_name: orderOrItem?.store_name,
      store_name_nested: orderOrItem?.store?.name,
      store_title: orderOrItem?.store?.title,
      store_id: orderOrItem?.store?.id,
      stores_first_name: orderOrItem?.stores?.[0]?.name,
      main_store: orderOrItem?.main_store
    },
    isValid: normalizeStoreName(orderOrItem) !== 'متجر غير معروف',
    type: typeof orderOrItem,
    constructor: orderOrItem?.constructor?.name || 'Unknown'
  };
}
