import type { Component } from 'solid-js';

import { ICON_SIZE_MEDIUM } from '../constants/ui';

/**
 * Props for the Icon component
 * @interface IconProps
 */
interface IconProps {
  /** The name of the icon file (without .svg extension) */
  name: string;
  /** Size of the icon in pixels (default: 24) */
  size?: number;
  /** Additional CSS classes to apply to the icon */
  class?: string;
  /** Color for the icon (CSS color value) */
  color?: string;
  /** Whether to invert the icon in dark mode */
  invertInDarkMode?: boolean;
}

/**
 * Icon component for displaying SVG icons from the Phosphor icon set
 *
 * Icons must be available in the public/icons directory.
 * Run the setup-icons.sh script to add new icons.
 *
 * @example
 * <Icon name="house" size={24} />
 * <Icon name="books" color="#3b82f6" />
 * <Icon name="house" invertInDarkMode={true} />
 *
 * @param props Component props
 * @returns Component
 */
const Icon: Component<IconProps> = (props) => {
  // Build CSS classes including dark mode invert filter
  const cssClasses = () => {
    let classes = props.class ?? '';

    // Add dark mode invert filter if requested (default is true)
    if (props.invertInDarkMode !== false) {
      classes += ' dark:invert';
    }

    return classes.trim();
  };

  return (
    <img
      src={`/icons/${props.name}.svg`}
      alt={`${props.name} icon`}
      class={cssClasses()}
      style={{
        width: `${props.size ?? ICON_SIZE_MEDIUM}px`,
        height: `${props.size ?? ICON_SIZE_MEDIUM}px`,
        'vertical-align': 'middle',
        ...(props.color && { filter: `drop-shadow(0 0 0 ${props.color})` })
      }}
    />
  );
};

export default Icon;