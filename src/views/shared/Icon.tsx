import m from 'mithril';
import type { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import { Component } from '../Component';

export interface IconAttrs {
  icon: IconDefinition;
  class: string;
}

class Icon extends Component<IconAttrs> {
  protected render(): m.Children {
    const [width, height, , , pathData] = this.attrs.icon.icon;
    return (
      <svg
        class={this.attrs.class}
        viewBox={[0, 0, width, height].join(' ')}
        // Some glyphs draw outside their viewBox
        overflow="visible"
        aria-hidden="true"
      >
        <path d={[pathData].flat().join(' ')} fill="currentColor" />
      </svg>
    );
  }
}

export default Icon;
