import m from 'mithril';
import { Component } from '../Component';

interface PageHeaderAttrs {
  title: string;
}

class PageHeader extends Component<PageHeaderAttrs> {
  protected render(): m.Children {
    const { attrs, children } = this;
    return m(
      'div',
      {
        // As tall as a row of buttons even without one, so the title and
        // content sit at the same height on every page.
        class:
          'tw:mb-8 tw:flex tw:min-h-10 tw:flex-col tw:gap-4 tw:sm:flex-row tw:sm:items-center tw:sm:justify-between',
      },
      [
        m(
          'h1',
          { class: 'tw:text-2xl tw:font-semibold tw:tracking-tight' },
          attrs.title
        ),
        m(
          'div',
          {
            class: 'tw:flex tw:shrink-0 tw:flex-wrap tw:gap-2 tw:empty:hidden',
          },
          children
        ),
      ]
    );
  }
}

export default PageHeader;
