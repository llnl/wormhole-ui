import m from 'mithril';
import Header from './Header';
import Footer from './Footer';

const Root: m.Component = {
  view: (vnode: m.Vnode) =>
    m('div', { class: 'tw:min-h-screen tw:flex tw:flex-col' }, [
      m(Header),
      m(
        'main',
        {
          class:
            'tw:mx-auto tw:w-full tw:max-w-6xl tw:flex-grow tw:px-4 tw:py-8 tw:sm:px-6 tw:sm:py-10',
        },
        vnode.children
      ),
      m(Footer),
    ]),
};

export default Root;
