import m from 'mithril';
import { Component } from './Component';
import Header from './Header';
import Footer from './Footer';

class Root extends Component {
  protected render(): m.Children {
    return m('div', { class: 'tw:min-h-screen tw:flex tw:flex-col' }, [
      m(Header),
      m(
        'main',
        {
          class:
            'tw:mx-auto tw:w-full tw:max-w-6xl tw:flex-grow tw:px-4 tw:py-8 tw:sm:px-6 tw:sm:py-10',
        },
        this.children
      ),
      m(Footer),
    ]);
  }
}

export default Root;
