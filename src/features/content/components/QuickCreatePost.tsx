import type { JSX } from 'solid-js';
import { createSignal } from 'solid-js';

import { useToast } from '../../../shared/components/Toast';
import { ToastDisplay } from '../../../shared/components/ToastDisplay';
import { useContentActions, useReadingStatusActions } from '../../../shared/stores/contentStore';
import type { PostData, ContentData } from '../../../shared/types';
import { createContent } from '../utils/contentCreation';
import { updateReadingStatusStore } from '../utils/storeUpdates';
import { validateBeforeSubmit } from '../utils/submitValidation';
import { getSuccessMessage } from '../utils/successMessages';

import { QuickCreateForm } from './QuickCreateForm';


interface QuickCreatePostProps {
  onPostCreated?: (post: PostData) => void;
  onContentCataloged?: (content: ContentData) => void;
  onFeedRefresh?: () => Promise<void>;
}

const INTERACTION_TYPES = [
  { id: 'read', label: 'Read', icon: 'book-open' },
  { id: 'reading', label: 'Reading', icon: 'book' },
  { id: 'wrote', label: 'Wrote', icon: 'pencil' },
  { id: 'queued', label: 'Queued', icon: 'queue' },
  { id: 'bought', label: 'Bought', icon: 'check-circle' },
  { id: 'catalog', label: 'Catalog', icon: 'file-plus' }
];

// Helper to transform toast (info becomes success)
function transformToastForDisplay(toast: ReturnType<ReturnType<typeof useToast>['toast']>): { message: string; type: 'success' | 'error' | 'warning' } | null {
  if (!toast) {
    return null;
  }
  const type = toast.type;
  // Use intermediate variable to avoid chained OR operators
  const isInfoType = type === 'info';
  const hasNoType = !type;
  if (isInfoType || hasNoType) {
    return { message: toast.message, type: 'success' as const };
  }
  // Check each valid type individually
  const isSuccessType = type === 'success';
  const isErrorType = type === 'error';
  const isWarningType = type === 'warning';
  // Use intermediate variable to avoid chained OR operators
  const isValidType = isSuccessType || isErrorType;
  if (isValidType || isWarningType) {
    return { message: toast.message, type };
  }
  return { message: toast.message, type: 'success' as const };
}

export default function QuickCreatePost(props: QuickCreatePostProps): JSX.Element {
  const contentActions = useContentActions();
  const readingStatusActions = useReadingStatusActions();
  const { toast, show: showToast } = useToast();

  const [isExpanded, setIsExpanded] = createSignal(false);
  const [url, setUrl] = createSignal('');
  const [selectedActionType, setSelectedActionType] = createSignal('read');
  const [showDropdown, setShowDropdown] = createSignal(false);
  const [isSubmitting, setIsSubmitting] = createSignal(false);

  const getAvailableInteractionTypes = () => {
    return [...INTERACTION_TYPES];
  };

  const getSelectedAction = (): { id: string; label: string; icon: string } => {
    const found = getAvailableInteractionTypes().find(type => type.id === selectedActionType());
    // INTERACTION_TYPES[0] is guaranteed to exist by construction, so default to it
    if (!found) {
      const defaultAction = INTERACTION_TYPES[0];
      if (defaultAction) {
        return defaultAction;
      }
      // Fallback (should never happen)
      return { id: 'read', label: 'Read', icon: 'book-open' };
    }
    return found;
  };

  const resetFormState = () => {
    setUrl('');
    setIsExpanded(false);
    setIsSubmitting(false);
  };

  const handleSuccess = async(result: PostData & { content?: ContentData }) => {
    // result.content is always present from PostData interface
    const contentData = result.content;

    // Trigger appropriate callback
    if (selectedActionType() === 'catalog') {
      props.onContentCataloged?.(contentData);
    } else {
      props.onPostCreated?.(result);
    }

    contentActions().addContent(contentData);
    await updateReadingStatusStore(selectedActionType(), contentData, readingStatusActions());
    showToast(getSuccessMessage(selectedActionType()), { type: 'success' });

    if (props.onFeedRefresh) {
      await props.onFeedRefresh();
    }

    resetFormState();
  };

  const handleSubmit = async() => {
    if (!url().trim() || isSubmitting()) {return;}
    setIsSubmitting(true);

    const validation = await validateBeforeSubmit(url());
    if (!validation.isValid) {
      showToast(validation.errorMessage, { type: validation.errorType });
      setIsSubmitting(false);
      return;
    }

    const result = await createContent(validation.inputUrl, selectedActionType());
    if (!result.success && result.error) {
      showToast(result.error, { type: 'error' });
      setIsSubmitting(false);
      return;
    }

    if (result.data) {
      await handleSuccess(result.data);
    }
  };

  const handleKeyPress = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit().catch(() => {});
    }
  };

  const resetForm = () => {
    resetFormState();
    setShowDropdown(false);
  };

  const handleSubmitClick = () => {
    handleSubmit().catch(() => {});
  };

  return (
    <>
      <QuickCreateForm
        isExpanded={isExpanded()}
        url={url()}
        selectedActionType={selectedActionType()}
        showDropdown={showDropdown()}
        isSubmitting={isSubmitting()}
        interactionTypes={getAvailableInteractionTypes()}
        selectedAction={getSelectedAction()}
        onExpand={() => setIsExpanded(true)}
        onUrlChange={setUrl}
        onKeyPress={handleKeyPress}
        onSubmit={handleSubmitClick}
        onReset={resetForm}
        onToggleDropdown={() => setShowDropdown(!showDropdown())}
        onSelectActionType={setSelectedActionType}
        onCloseDropdown={() => setShowDropdown(false)}
      />
      <ToastDisplay toast={transformToastForDisplay(toast())} />
    </>
  );
}
