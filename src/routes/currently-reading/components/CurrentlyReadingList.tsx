import { Content } from '../../../features/content';
import { ContentFeed } from '../../../shared/components/ContentFeed';
import { EMPTY_STATE_CURRENTLY_READING_OWNER } from '../../../shared/constants/emptyStates';
import type { ContentData } from '../../../shared/types/content';

interface CurrentlyReadingListProps {
  items: ContentData[];
  onRefresh: () => void;
}

export function CurrentlyReadingList(props: CurrentlyReadingListProps) {
  return (
    <ContentFeed
      items={props.items}
      gap="lg"
      renderItem={(item) => (
        <Content
          item={item}
          onLibraryRefresh={props.onRefresh}
          onQueueRefresh={props.onRefresh}
          onListRefresh={props.onRefresh}
          onReadingStatusRefresh={props.onRefresh}
          viewContext="owner"
        />
      )}
      emptyState={EMPTY_STATE_CURRENTLY_READING_OWNER}
    />
  );
}
