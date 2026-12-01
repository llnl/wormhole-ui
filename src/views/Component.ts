import type m from 'mithril';

/**
 * Base for the views. The attributes and children are on `this`, set before
 * each render, so handlers and the hooks that follow a render share them with
 * `render`. A hook that runs before it, such as `onbeforeupdate`, must read
 * them from its vnode.
 */
export abstract class Component<
  Attrs = Record<string, never>,
> implements m.ClassComponent<Attrs> {
  protected attrs: Attrs;
  protected children: m.Children;

  constructor(vnode: m.CVnode<Attrs>) {
    this.attrs = vnode.attrs;
    this.children = vnode.children;
  }

  oninit?(vnode: m.CVnode<Attrs>): void;
  oncreate?(vnode: m.CVnodeDOM<Attrs>): void;
  onupdate?(vnode: m.CVnodeDOM<Attrs>): void;
  onremove?(vnode: m.CVnodeDOM<Attrs>): void;

  view(vnode: m.CVnode<Attrs>): m.Children {
    this.attrs = vnode.attrs;
    this.children = vnode.children;
    return this.render();
  }

  protected abstract render(): m.Children;
}
