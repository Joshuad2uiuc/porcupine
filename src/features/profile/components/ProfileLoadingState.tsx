import type { Component } from 'solid-js';

const ProfileLoadingState: Component = () => {
  return (
    <div class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
    </div>
  );
};

export default ProfileLoadingState;
