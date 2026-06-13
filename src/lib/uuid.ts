/**
 * Generate a proper UUID v4
 * Use this instead of Date.now() for all entity IDs
 */
export const generateUUID = (): string => {
  return crypto.randomUUID();
};
