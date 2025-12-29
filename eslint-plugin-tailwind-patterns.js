// ESLint Plugin for Tailwind Pattern Enforcement
// Custom plugin to enforce our design system patterns

const tailwindPatternRules = {
  'enforce-pattern-imports': {
    meta: {
      type: 'suggestion',
      docs: {
        description: 'Enforce proper imports when using Tailwind patterns',
        category: 'Stylistic Issues',
        recommended: true,
      },
      fixable: 'code',
      schema: [],
      messages: {
        missingImport: 'Pattern "{{pattern}}" used but not imported from tailwind-patterns',
        usePattern: 'Use {{pattern}} instead of hardcoded class "{{class}}"',
      },
    },
    create(context) {
      const sourceCode = context.getSourceCode();
      const imports = new Set();
      const usedPatterns = new Set();
      
      // Map of class patterns to suggested patterns
      const classToPattern = {
        'text-sm': 'typography.smallText',
        'text-lg': 'typography.sectionTitle', 
        'text-xl': 'typography.sectionTitle',
        'text-2xl': 'typography.pageTitle',
        'text-3xl': 'typography.heroTitle',
        'text-4xl': 'typography.heroTitle',
        'text-5xl': 'typography.heroTitle',
        'text-2xs': 'typography.microText',
        'truncate': 'textTruncation.single',
        'line-clamp-1': 'textTruncation.single',
        'line-clamp-2': 'textTruncation.title',
        'line-clamp-3': 'textTruncation.description',
        'line-clamp-4': 'textTruncation.excerpt',
        'text-red-500': 'text-semantic-error-500',
        'text-red-600': 'text-semantic-error-600',
        'text-green-500': 'text-semantic-success-500',
        'text-green-600': 'text-semantic-success-600',
        'text-yellow-500': 'text-semantic-warning-500',
        'text-yellow-600': 'text-semantic-warning-600',
        'bg-red-50': 'status.error or enhancedForms.errorBg',
        'bg-green-50': 'status.success or enhancedForms.successBg',
        'bg-yellow-50': 'status.warning or enhancedForms.warningBg',
        'shadow-sm': 'shadows.sm or shadows.content',
        'shadow-md': 'shadows.content or shadows.reading',
        'shadow-lg': 'shadows.floating or shadows.content',
        'transition-colors duration-150': 'animations.colorTransition',
        'transition-all duration-200': 'animations.allTransition',
      };

      return {
        ImportDeclaration(node) {
          if (node.source.value === '../shared/styles/tailwind-patterns' || 
              node.source.value === '../../shared/styles/tailwind-patterns' ||
              node.source.value === '../../../shared/styles/tailwind-patterns') {
            node.specifiers.forEach(spec => {
              if (spec.type === 'ImportSpecifier') {
                imports.add(spec.imported.name);
              }
            });
          }
        },

        Literal(node) {
          if (typeof node.value === 'string') {
            // Check for hardcoded classes that should use patterns
            Object.keys(classToPattern).forEach(hardcodedClass => {
              if (node.value.includes(hardcodedClass)) {
                const suggestedPattern = classToPattern[hardcodedClass];
                context.report({
                  node,
                  messageId: 'usePattern',
                  data: {
                    pattern: suggestedPattern,
                    class: hardcodedClass,
                  },
                });
              }
            });
          }
        },

        'Program:exit'() {
          // Check if used patterns are imported
          usedPatterns.forEach(pattern => {
            const [importGroup] = pattern.split('.');
            if (!imports.has(importGroup)) {
              // This would need more sophisticated tracking
              // to report at the actual usage location
            }
          });
        },
      };
    },
  },

  'no-manual-dark-mode': {
    meta: {
      type: 'problem',
      docs: {
        description: 'Prevent manual dark mode conditionals',
        category: 'Best Practices',
        recommended: true,
      },
      schema: [],
      messages: {
        manualDarkMode: 'Use darkModePatterns.{{pattern}} instead of manual isDark() conditionals',
      },
    },
    create(context) {
      return {
        ConditionalExpression(node) {
          const sourceCode = context.getSourceCode();
          const code = sourceCode.getText(node);
          
          if (code.includes('isDark()') && code.includes('bg-gray')) {
            context.report({
              node,
              messageId: 'manualDarkMode',
              data: { pattern: 'cardBg or pageBg' },
            });
          }
          
          if (code.includes('isDark()') && code.includes('text-gray')) {
            context.report({
              node,
              messageId: 'manualDarkMode', 
              data: { pattern: 'textPrimary, textSecondary, or textTertiary' },
            });
          }
        },
      };
    },
  },

  'prefer-prose-classes': {
    meta: {
      type: 'suggestion',
      docs: {
        description: 'Suggest prose classes for content areas',
        category: 'Stylistic Issues',
        recommended: false,
      },
      schema: [],
      messages: {
        useProse: 'Consider using prose classes from @tailwindcss/typography for content areas',
      },
    },
    create(context) {
      return {
        JSXElement(node) {
          // Check for content containers that might benefit from prose
          const elementName = node.openingElement.name.name;
          const hasContentIndicator = node.openingElement.attributes?.some(attr => 
            attr.name?.name === 'className' && 
            typeof attr.value?.value === 'string' &&
            (attr.value.value.includes('description') || 
             attr.value.value.includes('content') ||
             attr.value.value.includes('article'))
          );

          if ((elementName === 'div' || elementName === 'section') && hasContentIndicator) {
            context.report({
              node: node.openingElement,
              messageId: 'useProse',
            });
          }
        },
      };
    },
  },

  'no-hardcoded-colors': {
    meta: {
      type: 'error',
      docs: {
        description: 'Prevent hardcoded Tailwind colors outside of semantic system',
        category: 'Best Practices', 
        recommended: true,
      },
      schema: [],
      messages: {
        hardcodedColor: 'Use semantic color "{{suggestion}}" instead of hardcoded "{{color}}"',
      },
    },
    create(context) {
      const colorMappings = {
        'text-red-500': 'text-semantic-error-500',
        'text-red-600': 'text-semantic-error-600',
        'text-red-700': 'text-semantic-error-700',
        'bg-red-50': 'status.error or enhancedForms.errorBg',
        'bg-red-100': 'status.error or enhancedForms.errorBg',
        'text-green-500': 'text-semantic-success-500',
        'text-green-600': 'text-semantic-success-600',
        'text-green-700': 'text-semantic-success-700',
        'bg-green-50': 'status.success or enhancedForms.successBg',
        'bg-green-100': 'status.success or enhancedForms.successBg',
        'text-yellow-500': 'text-semantic-warning-500',
        'text-yellow-600': 'text-semantic-warning-600',
        'bg-yellow-50': 'status.warning or enhancedForms.warningBg',
        'text-blue-600': 'text-primary-600 or typography.link',
        'text-blue-500': 'text-primary-500 or typography.link',
      };

      return {
        Literal(node) {
          if (typeof node.value === 'string') {
            Object.keys(colorMappings).forEach(hardcodedColor => {
              if (node.value.includes(hardcodedColor)) {
                context.report({
                  node,
                  messageId: 'hardcodedColor',
                  data: {
                    color: hardcodedColor,
                    suggestion: colorMappings[hardcodedColor],
                  },
                });
              }
            });
          }
        },
      };
    },
  },

  'no-hardcoded-grays': {
    meta: {
      type: 'error',
      docs: {
        description: 'Prevent hardcoded gray values - use standardized gray patterns instead',
        category: 'Best Practices',
        recommended: true,
      },
      schema: [],
      messages: {
        hardcodedGray: 'Use standardized gray pattern "{{suggestion}}" instead of hardcoded "{{gray}}"',
        importUtils: 'Import utils from tailwind-patterns to use standardized gray patterns',
      },
    },
    create(context) {
      const grayMappings = {
        // Text grays
        'text-gray-900': 'utils.textPrimary',
        'text-gray-800': 'utils.textPrimary', 
        'text-gray-700': 'utils.textSecondary',
        'text-gray-600': 'utils.textSecondary',
        'text-gray-500': 'utils.textTertiary',
        'text-gray-400': 'utils.textQuaternary',
        'text-gray-300': 'utils.textMuted',
        
        // Background grays
        'bg-gray-50': 'utils.subtleBackground or utils.pageBackground',
        'bg-gray-100': 'utils.accentBackground',
        'bg-gray-200': 'utils.pressedBackground',
        'bg-gray-800': 'utils.surfaceBackground',
        'bg-gray-900': 'utils.pageBackground',
        
        // Border grays
        'border-gray-100': 'utils.borderLight',
        'border-gray-200': 'utils.border',
        'border-gray-300': 'utils.borderStrong',
        'border-gray-600': 'utils.borderStrong',
        'border-gray-700': 'utils.border',
        
        // Hover states
        'hover:bg-gray-100': 'utils.hoverBackground',
        'hover:bg-gray-800': 'utils.hoverBackground',
        'hover:border-gray-300': 'utils.borderHover',
        'hover:border-gray-600': 'utils.borderHover',
        
        // Dark mode variants
        'dark:text-gray-300': 'utils.textSecondary',
        'dark:text-gray-400': 'utils.textTertiary',
        'dark:text-gray-500': 'utils.textQuaternary',
        'dark:bg-gray-800': 'utils.surfaceBackground',
        'dark:bg-gray-900': 'utils.pageBackground',
        'dark:border-gray-600': 'utils.borderStrong',
        'dark:border-gray-700': 'utils.border',
        'dark:hover:bg-gray-800': 'utils.hoverBackground',
      };

      return {
        Literal(node) {
          if (typeof node.value === 'string') {
            // Check for any gray-[number] pattern
            const grayRegex = /(text-gray-\d+|bg-gray-\d+|border-gray-\d+|hover:bg-gray-\d+|hover:border-gray-\d+|dark:text-gray-\d+|dark:bg-gray-\d+|dark:border-gray-\d+|dark:hover:bg-gray-\d+)/g;
            const matches = node.value.match(grayRegex);
            
            if (matches) {
              matches.forEach(match => {
                const suggestion = grayMappings[match] || 'utils.textPrimary/textSecondary/textTertiary or utils.border/borderLight/borderStrong or utils.surfaceBackground/pageBackground';
                
                context.report({
                  node,
                  messageId: 'hardcodedGray',
                  data: {
                    gray: match,
                    suggestion: suggestion,
                  },
                });
              });
            }
          }
        },
      };
    },
  },
};

export default {
  rules: tailwindPatternRules,
  configs: {
    recommended: {
      plugins: ['tailwind-patterns'],
      rules: {
        'tailwind-patterns/enforce-pattern-imports': 'error',
        'tailwind-patterns/no-manual-dark-mode': 'error',
        'tailwind-patterns/prefer-prose-classes': 'warn',
        'tailwind-patterns/no-hardcoded-colors': 'error',
        'tailwind-patterns/no-hardcoded-grays': 'error',
      },
    },
    strict: {
      plugins: ['tailwind-patterns'],
      rules: {
        'tailwind-patterns/enforce-pattern-imports': 'error',
        'tailwind-patterns/no-manual-dark-mode': 'error',
        'tailwind-patterns/prefer-prose-classes': 'error',
        'tailwind-patterns/no-hardcoded-colors': 'error',
        'tailwind-patterns/no-hardcoded-grays': 'error',
      },
    },
  },
};