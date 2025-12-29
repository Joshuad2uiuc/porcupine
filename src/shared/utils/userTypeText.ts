/**
 * Utility function to get the library text
 */
export const getLibraryText = (): string => {
  return 'Library';
};

/**
 * Get the lowercase version of the library text
 */
export const getLibraryTextLower = (): string => {
  return getLibraryText().toLowerCase();
};

/**
 * Get possessive form (e.g., "My Library")
 */
export const getMyLibraryText = (): string => {
  const libraryText = getLibraryText();
  return `My ${libraryText}`;
};