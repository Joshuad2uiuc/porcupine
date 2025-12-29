import { useNavigate, useSearchParams } from '@solidjs/router';
import { createSignal, Show } from 'solid-js';

import { MOBILE_SEARCH_BLUR_DELAY_MS } from '../../constants/ui';
import { useIsMobileLayout } from '../../stores';
import { cards, animations } from '../../styles/tailwind-patterns';

import HeaderActions from './HeaderActions';
import HeaderLogo from './HeaderLogo';
import HeaderSearchBar from './HeaderSearchBar';

interface HeaderProps {
  onDarkModeToggle?: () => void;
  onSearch?: (query: string) => void;
  onMenuToggle?: () => void;
}

export default function Header(props: HeaderProps) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isMobileLayout = useIsMobileLayout();
  const [searchQuery, setSearchQuery] = createSignal(
    typeof searchParams.q === 'string' ? searchParams.q : (searchParams.q?.[0] ?? '')
  );
  const [isMobileSearchExpanded, setIsMobileSearchExpanded] = createSignal(false);

  const handleDarkModeToggle = () => {
    props.onDarkModeToggle?.();
  };

  const handleSearch = (e: Event) => {
    e.preventDefault();
    if (searchQuery().trim()) {
      if (props.onSearch) {
        props.onSearch(searchQuery());
      } else {
        navigate(`/search?q=${encodeURIComponent(searchQuery())}`);
      }
    }
  };

  const handleMobileSearchToggle = () => {
    setIsMobileSearchExpanded(!isMobileSearchExpanded());
  };

  const handleMobileSearchBlur = () => {
    setTimeout(() => {
      setIsMobileSearchExpanded(false);
    }, MOBILE_SEARCH_BLUR_DELAY_MS);
  };

  const goHome = () => {
    setSearchQuery('');
    navigate('/', { replace: true });
  };

  return (
    <header class={`fixed top-0 left-0 right-0 z-50 ${cards.background} border-b ${cards.border} ${animations.colorTransition}`}>
      <div class="relative w-full">
        <Show when={isMobileSearchExpanded()} fallback={
          /* Normal header layout */
          <div class="flex items-center justify-between h-16 px-4">
            <HeaderLogo
              showMobileMenu={isMobileLayout()}
              onMenuToggle={props.onMenuToggle}
              onLogoClick={goHome}
            />
            <HeaderActions
              onSearchToggle={handleMobileSearchToggle}
              onDarkModeToggle={handleDarkModeToggle}
            />
          </div>
        }>
          {/* Expanded search layout - different for mobile vs desktop */}
          <Show when={isMobileLayout()} fallback={
            /* Desktop expanded search - partial width */
            <div class="flex items-center justify-between h-16 px-4">
              <HeaderLogo
                showMobileMenu={isMobileLayout()}
                onMenuToggle={props.onMenuToggle}
                onLogoClick={goHome}
              />

              {/* Center section - expanded search */}
              <div class="flex-1 flex items-center justify-center px-8 max-w-content mx-auto">
                <HeaderSearchBar
                  searchQuery={searchQuery()}
                  onSearchQueryChange={setSearchQuery}
                  onSearchSubmit={handleSearch}
                  onClose={() => setIsMobileSearchExpanded(false)}
                  onBlur={handleMobileSearchBlur}
                />
              </div>

              <HeaderActions
                onSearchToggle={handleMobileSearchToggle}
                onDarkModeToggle={handleDarkModeToggle}
              />
            </div>
          }>
            {/* Mobile full-width search layout */}
            <div class="flex items-center h-16 px-4 gap-3">
              <div class="flex-1">
                <HeaderSearchBar
                  searchQuery={searchQuery()}
                  onSearchQueryChange={setSearchQuery}
                  onSearchSubmit={handleSearch}
                  onClose={() => setIsMobileSearchExpanded(false)}
                  onBlur={handleMobileSearchBlur}
                />
              </div>
            </div>
          </Show>
        </Show>
      </div>
    </header>
  );
}
