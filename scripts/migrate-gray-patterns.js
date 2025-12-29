#!/usr/bin/env node

/**
 * Migration Script: Replace Hardcoded Gray Values with Standardized Patterns
 * 
 * This script systematically replaces hardcoded Tailwind gray classes with
 * standardized patterns from tailwind-patterns.ts
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

// Gray replacement patterns based on our standardized design system
const GRAY_REPLACEMENTS = {
  // Text Colors
  'text-gray-900 dark:text-white': 'utils.textPrimary',
  'text-gray-900': 'utils.textPrimary',
  'text-gray-600 dark:text-gray-300': 'utils.textSecondary', 
  'text-gray-600': 'utils.textSecondary',
  'text-gray-500 dark:text-gray-400': 'utils.textTertiary',
  'text-gray-500': 'utils.textTertiary',
  'text-gray-400 dark:text-gray-500': 'utils.textQuaternary',
  'text-gray-400': 'utils.textQuaternary',
  'text-gray-700': 'utils.textSecondary', // Convert to semantic equivalent
  
  // Background Colors
  'bg-gray-50 dark:bg-gray-900': 'utils.pageBackground',
  'bg-gray-50': 'utils.subtleBackground',
  'bg-white dark:bg-gray-800': 'utils.surfaceBackground',
  'bg-gray-100 dark:bg-gray-800': 'utils.accentBackground',
  'bg-gray-100': 'utils.accentBackground',
  'bg-gray-200 dark:bg-gray-700': 'utils.pressedBackground',
  'bg-gray-200': 'utils.pressedBackground',
  'hover:bg-gray-100 dark:hover:bg-gray-800': 'utils.hoverBackground',
  'hover:bg-gray-100': 'utils.hoverBackground',
  'dark:hover:bg-gray-800': 'utils.hoverBackground',
  
  // Border Colors
  'border-gray-200 dark:border-gray-700': 'utils.border',
  'border-gray-200': 'utils.border',
  'border-gray-100 dark:border-gray-800': 'utils.borderLight',
  'border-gray-100': 'utils.borderLight',
  'border-gray-300 dark:border-gray-600': 'utils.borderStrong',
  'border-gray-300': 'utils.borderStrong',
  'hover:border-gray-300 dark:hover:border-gray-600': 'utils.borderHover',
  'hover:border-gray-300': 'utils.borderHover',
  'dark:hover:border-gray-600': 'utils.borderHover',
  
  // Common combinations
  'dark:border-gray-700': 'utils.border',
  'dark:text-gray-300': 'utils.textSecondary',
  'dark:text-gray-400': 'utils.textTertiary',
  'dark:bg-gray-800': 'utils.surfaceBackground',
  'dark:bg-gray-900': 'utils.pageBackground',
};

// Files to include in migration
const INCLUDE_PATTERNS = [
  'src/**/*.tsx',
  'src/**/*.ts',
  '!src/**/*.d.ts',
  '!src/shared/styles/tailwind-patterns.ts' // Skip our patterns file
];

// Files to exclude
const EXCLUDE_PATTERNS = [
  'node_modules/**',
  'dist/**',
  'build/**',
  '.git/**'
];

class GrayMigrator {
  constructor() {
    this.filesProcessed = 0;
    this.replacementsMade = 0;
    this.errors = [];
  }

  /**
   * Find all files to process
   */
  findFiles() {
    try {
      // Use find command to get all TypeScript/TSX files
      const result = execSync(
        `find src -name "*.tsx" -o -name "*.ts" | grep -v ".d.ts" | grep -v "tailwind-patterns.ts"`,
        { encoding: 'utf8' }
      );
      return result.trim().split('\n').filter(Boolean);
    } catch (error) {
      console.error('Error finding files:', error.message);
      return [];
    }
  }

  /**
   * Check if file needs utils import
   */
  needsUtilsImport(content) {
    return /utils\.(textPrimary|textSecondary|textTertiary|textQuaternary|textMuted|pageBackground|surfaceBackground|subtleBackground|accentBackground|hoverBackground|pressedBackground|border|borderLight|borderStrong|borderHover)/.test(content);
  }

  /**
   * Add utils import if needed
   */
  addUtilsImport(content, filePath) {
    if (!this.needsUtilsImport(content)) {
      return content;
    }

    // Check if utils is already imported
    if (content.includes('utils') && content.includes('tailwind-patterns')) {
      return content;
    }

    // Find existing tailwind-patterns import
    const importMatch = content.match(/import\s+{([^}]+)}\s+from\s+['"][^'"]*tailwind-patterns['"];?/);
    
    if (importMatch) {
      const existingImports = importMatch[1];
      if (!existingImports.includes('utils')) {
        // Add utils to existing import
        const newImports = existingImports.trim() + ', utils';
        content = content.replace(importMatch[0], importMatch[0].replace(existingImports, newImports));
      }
    } else {
      // Add new import - calculate relative path
      const depth = filePath.split('/').length - 2; // -1 for filename, -1 for src
      const relativePath = '../'.repeat(depth) + 'shared/styles/tailwind-patterns';
      
      // Find first import or add at top
      const firstImportMatch = content.match(/^import\s+.*$/m);
      if (firstImportMatch) {
        content = content.replace(firstImportMatch[0], 
          `import { utils } from '${relativePath}';\n${firstImportMatch[0]}`);
      } else {
        content = `import { utils } from '${relativePath}';\n\n${content}`;
      }
    }

    return content;
  }

  /**
   * Process a single file
   */
  processFile(filePath) {
    try {
      let content = fs.readFileSync(filePath, 'utf8');
      const originalContent = content;
      let fileReplacements = 0;

      // Apply replacements
      for (const [pattern, replacement] of Object.entries(GRAY_REPLACEMENTS)) {
        const regex = new RegExp(escapeRegExp(pattern), 'g');
        const matches = content.match(regex);
        if (matches) {
          content = content.replace(regex, `\${${replacement}}`);
          fileReplacements += matches.length;
        }
      }

      // Add utils import if needed
      if (fileReplacements > 0) {
        content = this.addUtilsImport(content, filePath);
      }

      // Write file if changes were made
      if (content !== originalContent) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`✅ ${filePath}: ${fileReplacements} replacements`);
        this.replacementsMade += fileReplacements;
      }

      this.filesProcessed++;
    } catch (error) {
      this.errors.push(`${filePath}: ${error.message}`);
      console.error(`❌ Error processing ${filePath}:`, error.message);
    }
  }

  /**
   * Run the migration
   */
  async run() {
    console.log('🎨 Starting Gray Pattern Migration...\n');
    
    const files = this.findFiles();
    console.log(`Found ${files.length} files to process\n`);

    // Process each file
    for (const file of files) {
      this.processFile(file);
    }

    // Summary
    console.log('\n📊 Migration Summary:');
    console.log(`Files processed: ${this.filesProcessed}`);
    console.log(`Total replacements: ${this.replacementsMade}`);
    
    if (this.errors.length > 0) {
      console.log(`\n❌ Errors (${this.errors.length}):`);
      this.errors.forEach(error => console.log(`  ${error}`));
    }

    if (this.replacementsMade > 0) {
      console.log('\n✅ Migration completed successfully!');
      console.log('🔍 Please review the changes and test your application.');
    } else {
      console.log('\n✅ No hardcoded grays found - your codebase is already clean!');
    }
  }
}

/**
 * Escape special regex characters
 */
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Run if called directly
const migrator = new GrayMigrator();
migrator.run().catch(console.error);

export default GrayMigrator;
