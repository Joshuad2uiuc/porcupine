/**
 * App Store Export
 *
 * This provides direct access to the Zustand store for cases where
 * we need to interact with it outside of the SolidJS reactive system.
 */

// Re-export the store from the main stores file
// We'll update the main file to export the store instance
export { appStore } from './index';