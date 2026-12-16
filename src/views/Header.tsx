import m from 'mithril';
import {
  faKey,
  faLink,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import logoUrl from '../assets/wormhole-logo.svg';
import markUrl from '../assets/wormhole-mark.svg';
import { Component } from './Component';
import Icon from './shared/Icon';
import Link from './shared/Link';

interface NavTab {
  href: string;
  label: string;
  icon: IconDefinition;
}

const TABS: NavTab[] = [
  { href: '/tokens', label: 'Tokens', icon: faKey },
  { href: '/routes', label: 'Routes', icon: faLink },
];

class Header extends Component {
  protected render(): m.Children {
    // m.route.get() includes the query string, so strip it before comparing
    // against tab hrefs.
    const currentPath = m.route.get().split('?')[0];

    return (
      <header class="tw:sticky tw:top-0 tw:z-50 tw:border-b tw:border-base-300 tw:bg-base-100">
        <div class="tw:mx-auto tw:flex tw:h-14 tw:max-w-6xl tw:items-center tw:justify-between tw:gap-6 tw:px-4 tw:sm:px-6">
          <Link href="/" class="tw:shrink-0 tw:outline-offset-4">
            <picture>
              <source
                srcset={logoUrl}
                // Any narrower and the name doesn't fit beside the tabs.
                media="(min-width: 24rem)"
                width="586"
                height="123"
              />
              <img
                src={markUrl}
                alt="Wormhole"
                width="117"
                height="113"
                class="tw:h-7 tw:w-auto"
              />
            </picture>
          </Link>
          <nav class="tw:flex tw:h-full tw:gap-6" aria-label="Main">
            {TABS.map((tab) => {
              const isActive = tab.href === currentPath;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  class={`tw:-mb-px tw:flex tw:items-center tw:gap-2 tw:border-b-2 tw:text-sm tw:font-medium tw:transition-colors ${
                    isActive
                      ? 'tw:border-primary tw:text-base-content'
                      : 'tw:border-transparent tw:text-base-content/70 tw:hover:text-base-content'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon icon={tab.icon} class="tw:h-3.5 tw:w-3.5" />
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
    );
  }
}

export default Header;
