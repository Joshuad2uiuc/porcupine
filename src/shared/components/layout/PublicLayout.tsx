import type { JSX } from 'solid-js';

import { utils } from '../../styles/tailwind-patterns';

function PublicLayoutInner(props: { children: JSX.Element }) {
  return (
    <div class={`min-h-screen flex flex-col items-center justify-center ${utils.pageBackground}`}>
      <div class="w-full max-w-md mx-auto px-4">
        {props.children}
      </div>
    </div>
  );
}

const PublicLayout = (props: { children: JSX.Element }) => {
  return (
    <PublicLayoutInner>{props.children}</PublicLayoutInner>
  );
};

export default PublicLayout;