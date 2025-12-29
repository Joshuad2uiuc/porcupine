import { cards, animations, textTruncation, typography } from '../../shared/styles/tailwind-patterns';

interface LibraryShelfItemData {
  id: string;
  title: string;
  author?: {
    name: string;
  };
  authors?: string | string[];
}

function LibraryShelfItem(props: {
  item: LibraryShelfItemData,
  globalIndex: number,
  hoveredItem: () => number | null,
  focusedItemId: () => string | null,
  setHoveredItem: (idx: number | null) => void,
  setFocusedItem: (itemId: string | null) => void,
}) {
  const isHovered = () => props.hoveredItem() === props.globalIndex;
  const isFocused = () => props.focusedItemId() === props.item.id;

  const getItemClasses = () => {
    if (isFocused() || isHovered()) {
      return 'border-primary-500 dark:border-primary-400 bg-primary-50 dark:bg-primary-900';
    }
    return `border-transparent ${cards.background}`;
  };

  return (
    <button
      class={`flex flex-col items-center min-w-[120px] w-[120px] max-w-[120px] px-2 py-2 rounded-md border-2 flex-shrink-0 ${animations.colorTransition} ${getItemClasses()}`}
      onMouseEnter={() => props.setHoveredItem(props.globalIndex)}
      onFocus={() => props.setHoveredItem(props.globalIndex)}
      onMouseLeave={() => {
        // Add a small delay to prevent immediate hiding when moving to content card
        const MOUSE_LEAVE_DELAY_MS = 150;
        setTimeout(() => props.setHoveredItem(null), MOUSE_LEAVE_DELAY_MS);
      }}
      onBlur={() => props.setHoveredItem(null)}
      onClick={e => {
        e.stopPropagation();
        props.setFocusedItem(props.item.id);
      }}
    >
      <span class={`${typography.microText} font-medium ${textTruncation.single} w-full`}>{props.item.title}</span>
      <span class={`${typography.microText} ${textTruncation.single} w-full`}>{(() => {
        if (props.item.author?.name) {return props.item.author.name;}
        if (Array.isArray(props.item.authors)) {return props.item.authors[0];}
        if (props.item.authors) {return props.item.authors;}
        return 'Unknown author';
      })()}</span>
    </button>
  );
}

export default LibraryShelfItem;
