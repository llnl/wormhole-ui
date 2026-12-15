import m from 'mithril';
import { Component } from '../Component';

/** A route link. m.route.Link itself is an object, which JSX can't use. */
class Link extends Component<m.RouteLinkAttrs> {
  protected render(): m.Children {
    return m(m.route.Link, this.attrs, this.children);
  }
}

export default Link;
