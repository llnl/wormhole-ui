import m from 'mithril';
import { faKey, faLink } from '@fortawesome/free-solid-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { Component } from './Component';
import Icon from './shared/Icon';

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

    return m(
      'header',
      {
        class:
          'tw:sticky tw:top-0 tw:z-50 tw:border-b tw:border-base-300 tw:bg-base-100',
      },
      m(
        'div',
        {
          class:
            'tw:mx-auto tw:flex tw:h-14 tw:max-w-6xl tw:items-center tw:justify-between tw:gap-6 tw:px-4 tw:sm:px-6',
        },
        [
          m(
            'span',
            { class: 'tw:text-lg tw:font-semibold tw:tracking-tight' },
            'Wormhole'
          ),
          m(
            'nav',
            { class: 'tw:flex tw:h-full tw:gap-6', 'aria-label': 'Main' },
            TABS.map((tab) => {
              const isActive = tab.href === currentPath;
              return m(
                m.route.Link,
                {
                  key: tab.href,
                  href: tab.href,
                  class: `tw:-mb-px tw:flex tw:items-center tw:gap-2 tw:border-b-2 tw:text-sm tw:font-medium tw:transition-colors ${
                    isActive
                      ? 'tw:border-primary tw:text-base-content'
                      : 'tw:border-transparent tw:text-base-content/70 tw:hover:text-base-content'
                  }`,
                  'aria-current': isActive ? 'page' : undefined,
                },
                [
                  m(Icon, { icon: tab.icon, class: 'tw:h-3.5 tw:w-3.5' }),
                  tab.label,
                ]
              );
            })
          ),
        ]
      )
    );
  }
}

export default Header;
