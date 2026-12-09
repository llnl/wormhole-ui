import m from 'mithril';
import {
  config,
  icon,
  type IconDefinition,
  type IconParams,
} from '@fortawesome/fontawesome-svg-core';
import { Component } from '../Component';

// The stylesheet is imported into Tailwind's base layer instead (see
// index.css). Font Awesome's injected copy is unlayered, so it would override
// Tailwind utilities such as sizes on icons.
config.autoAddCss = false;

export interface IconAttrs {
  /** Font Awesome icon definition (e.g., faTrash, faPlus, faCheck) */
  icon: IconDefinition;
  /** Optional Tailwind or custom CSS classes */
  class?: string;
  /** Optional transform options (e.g., { rotate: 90, size: 20 }) */
  transform?: IconParams['transform'];
  /** Optional title for accessibility / tooltip */
  title?: string;
}

class Icon extends Component<IconAttrs> {
  protected render(): m.Children {
    const { icon: iconDef, class: className, transform, title } = this.attrs;

    const rendered = icon(iconDef, {
      classes: className ? className.split(' ') : undefined,
      transform,
      title,
    });

    if (rendered.html.length === 0) {
      return null;
    }

    // Render the SVG markup directly inside Mithril vnodes
    return m.trust(rendered.html[0]);
  }
}

export default Icon;
