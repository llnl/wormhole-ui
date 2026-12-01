import m from 'mithril';
import { faGithub } from '@fortawesome/free-brands-svg-icons';
import { Component } from './Component';
import Icon from './shared/Icon';

const REPO_URL = 'https://github.com/LLNL/wormhole';
const COPYRIGHT = '© 2026 Lawrence Livermore National Security, LLC';

class Footer extends Component {
  protected render(): m.Children {
    return m(
      'footer',
      {
        class:
          'tw:mx-auto tw:flex tw:w-full tw:max-w-6xl tw:flex-col tw:items-center tw:gap-1.5 tw:px-4 tw:py-8 tw:text-sm tw:text-base-content/70 tw:sm:px-6',
      },
      [
        m(
          'a',
          {
            href: REPO_URL,
            target: '_blank',
            rel: 'noopener noreferrer',
            class:
              'tw:inline-flex tw:items-center tw:gap-1.5 tw:transition-colors tw:hover:text-base-content',
          },
          [m(Icon, { icon: faGithub, class: 'tw:h-4 tw:w-4' }), 'GitHub']
        ),
        m('p', COPYRIGHT),
      ]
    );
  }
}

export default Footer;
