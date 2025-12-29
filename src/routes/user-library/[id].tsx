import { useParams } from '@solidjs/router';
import { createSignal, Show, onMount, onCleanup } from 'solid-js';

import { apiClient } from '../../api/client';
import type { UserProfileResponse } from '../../api/services/user';
import { useLibraryActions, useLibraryData, useLibraryLoading } from '../../shared/stores/contentStore';
import type { LibraryItem } from '../../shared/types/lists';

import LibraryContent from './LibraryContent';
import LibraryEmptyState from './LibraryEmptyState';
import LibraryHeader from './LibraryHeader';

// User library page content that requires authentication
function UserLibraryContent() {
  const params = useParams();
  const libraryActions = useLibraryActions();
  const libraryData = useLibraryData();
  const libraryLoading = useLibraryLoading();

  const [profileData, setProfileData] = createSignal<UserProfileResponse | null>(null);
  const [hoveredItem, setHoveredItem] = createSignal<number | null>(null);
  const [selectedItem, setSelectedItem] = createSignal<number | null>(null);
  let shelvesRef: HTMLDivElement | undefined;

  async function fetchUserData() {
    if (!params.id) {
      return;
    }

    // Fetch profile data
    const profile: UserProfileResponse = await apiClient.getUserProfile(params.id);
    setProfileData(profile);

    // Load library data through the store
    await libraryActions().loadLibraryItems(params.id);
  }

  // Click outside handler
  const handleClickOutside = (e: MouseEvent) => {
    const target = e.target;
    if (shelvesRef && target instanceof Node && !shelvesRef.contains(target)) {
      setSelectedItem(null);
    }
  };

  onMount(() => {
    fetchUserData().catch(console.error);
    document.addEventListener('mousedown', handleClickOutside);

    onCleanup(() => {
      document.removeEventListener('mousedown', handleClickOutside);
    });
  });

  const userData = () => {
    const profile = profileData();
    if (!profile) {return null;}
    return {
      id: profile.id,
      handle: profile.handle,
      displayName: profile.name,
      isOwnProfile: profile.isOwnProfile ?? false
    };
  };

  return (
    <div class="max-w-4xl mx-auto px-4 py-6">
      {/* Loading state */}
      <Show when={libraryLoading()}>
        <div class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
        </div>
      </Show>


      {/* Library content */}
      <Show when={userData()}>{(user) => (
        <>
        {/* Header */}
        <LibraryHeader
          userId={user().id}
          displayName={user().displayName}
          handle={user().handle}
          isOwnProfile={user().isOwnProfile}
        />

        {/* Library Items */}
        <Show
          when={(() => {
            const data = libraryData();
            return data !== null && Array.isArray(data) && data.length > 0 ? data : false;
          })()}
        >
          {(data) => (
            <LibraryContent
              libraryData={data() as LibraryItem[]}
              hoveredItem={hoveredItem}
              selectedItem={selectedItem}
              setHoveredItem={setHoveredItem}
              setSelectedItem={setSelectedItem}
              onLibraryRefresh={() => {
                libraryActions().refreshLibrary(params.id ?? null).catch(console.error);
              }}
              shelvesRef={el => (shelvesRef = el)}
            />
          )}
        </Show>

        {/* Empty state */}
        <Show when={libraryData() === null || (libraryData()?.length ?? 0) === 0}>
          <LibraryEmptyState
            displayName={user().displayName}
            isOwnProfile={user().isOwnProfile}
          />
        </Show>
        </>
      )}</Show>
    </div>
  );
}

// Export the user library page - auth protection handled at root level
export default function UserLibraryRoute() {
  return <UserLibraryContent />;
}
