import m from 'mithril';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faCircleExclamation } from '@fortawesome/free-solid-svg-icons';
import { Component } from '../Component';
import Icon from './Icon';

interface DataTableAttrs {
  /** A bar across the top of the card, such as filter tabs. */
  header?: m.Children;
  /** For screen readers only. */
  caption?: string;
  columns: m.Children;
  rows: m.Children;
  /**
   * Shown under the rows, outside the scrolling table, so it centers on the
   * visible card even when the table is wider than the screen.
   */
  message?: m.Children;
}

class DataTable extends Component<DataTableAttrs> {
  protected render(): m.Children {
    const { attrs } = this;
    return (
      <div class="tw:overflow-hidden tw:rounded-box tw:border tw:border-base-300 tw:bg-base-100">
        {attrs.header && (
          <div class="tw:border-b tw:border-base-300 tw:bg-base-200">
            {attrs.header}
          </div>
        )}
        <div class="tw:overflow-x-auto">
          <table class="tw:d-table">
            {attrs.caption !== undefined && (
              <caption class="tw:sr-only">{attrs.caption}</caption>
            )}
            {/* The card's top band is tinted: the header when there is one,
                otherwise the column headings. */}
            <thead
              class={`tw:text-base-content/70 ${attrs.header ? '' : 'tw:bg-base-200'}`}
            >
              <tr>{attrs.columns}</tr>
            </thead>
            <tbody>{attrs.rows}</tbody>
          </table>
        </div>
        {attrs.message}
      </div>
    );
  }
}

interface EmptyStateAttrs {
  icon: IconDefinition;
  title: string;
  hint?: m.Children;
  testid: string;
}

export class EmptyState extends Component<EmptyStateAttrs> {
  protected render(): m.Children {
    const { attrs } = this;
    return (
      <div
        class="tw:flex tw:flex-col tw:items-center tw:gap-1 tw:px-4 tw:py-12 tw:text-center"
        data-testid={attrs.testid}
      >
        <span class="tw:mb-2 tw:flex tw:h-10 tw:w-10 tw:items-center tw:justify-center tw:rounded-full tw:bg-base-200 tw:text-base-content/50">
          <Icon icon={attrs.icon} class="tw:h-4 tw:w-4" />
        </span>
        <p class="tw:font-medium">{attrs.title}</p>
        {attrs.hint && (
          <p class="tw:text-sm tw:text-base-content/70">{attrs.hint}</p>
        )}
      </div>
    );
  }
}

interface LoadErrorAttrs {
  message: string;
  testid: string;
}

export class LoadError extends Component<LoadErrorAttrs> {
  protected render(): m.Children {
    const { attrs } = this;
    return (
      <p
        class="tw:px-4 tw:py-8 tw:text-center tw:text-sm"
        role="alert"
        data-testid={attrs.testid}
      >
        <Icon
          icon={faCircleExclamation}
          class="tw:mr-2 tw:inline-block tw:h-4 tw:w-4 tw:align-text-bottom tw:text-error"
        />
        {attrs.message}
      </p>
    );
  }
}

export const missingValue = (): m.Children => (
  <span class="tw:text-base-content/70">—</span>
);

export default DataTable;
