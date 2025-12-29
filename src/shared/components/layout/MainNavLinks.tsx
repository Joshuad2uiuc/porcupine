import { A } from '@solidjs/router';
import type { Component } from 'solid-js';

import { navigation } from '../../styles/tailwind-patterns';
import { getLibraryText } from '../../utils/userTypeText';
import Icon from '../Icon';

interface MainNavLinksProps {
  onClose?: () => void;
}

const MainNavLinks: Component<MainNavLinksProps> = (props) => {
  const handleNavClick = () => {
    props.onClose?.();
  };

  return (
    <>
      <A
        href="/"
        end={true}
        onClick={handleNavClick}
        class={`${navigation.item} ${navigation.inactiveItem}`}
        activeClass={navigation.activeItem}
      >
        <Icon name="house" size={20} />
        <span>Home</span>
      </A>

      <A
        href="/lists"
        onClick={handleNavClick}
        class={`${navigation.item} ${navigation.inactiveItem}`}
        activeClass={navigation.activeItem}
      >
        <Icon name="books" size={20} />
        <span>Lists</span>
      </A>

      <A
        href="/library"
        onClick={handleNavClick}
        class={`${navigation.item} ${navigation.inactiveItem}`}
        activeClass={navigation.activeItem}
      >
        <Icon name="book" size={20} />
        <span>{getLibraryText()}</span>
      </A>

      <A
        href="/queue"
        onClick={handleNavClick}
        class={`${navigation.item} ${navigation.inactiveItem}`}
        activeClass={navigation.activeItem}
      >
        <Icon name="bookmark" size={20} />
        <span>Reading Queue</span>
      </A>

      <A
        href="/currently-reading"
        onClick={handleNavClick}
        class={`${navigation.item} ${navigation.inactiveItem}`}
        activeClass={navigation.activeItem}
      >
        <Icon name="book-open" size={20} />
        <span>Currently Reading</span>
      </A>
    </>
  );
};

export default MainNavLinks;
