import m from 'mithril';
import { faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons';
import type { Route } from '../../../models/Route';
import { Component } from '../../Component';
import Icon from '../../shared/Icon';
import { missingValue } from '../../shared/DataTable';

interface RouteRowAttrs {
  route: Route;
}

class RouteRow extends Component<RouteRowAttrs> {
  protected render(): m.Children {
    const { attrs } = this;
    return (
      <tr
        class="tw:transition-colors tw:hover:bg-base-200"
        data-testid={`route-row-${attrs.route.name}`}
      >
        <td class="tw:font-medium">{attrs.route.name}</td>
        <td class="tw:whitespace-nowrap">
          {attrs.route.src ? (
            <a
              href={attrs.route.src}
              target="_blank"
              rel="noopener noreferrer"
              class="tw:d-link tw:d-link-hover tw:inline-flex tw:items-center tw:gap-1.5 tw:text-secondary"
            >
              {attrs.route.src}
              <Icon
                icon={faArrowUpRightFromSquare}
                class="tw:h-3 tw:w-3 tw:opacity-60"
              />
            </a>
          ) : (
            missingValue()
          )}
        </td>
        <td class="tw:whitespace-nowrap tw:font-mono tw:text-xs tw:text-base-content/70">
          {attrs.route.dst ?? missingValue()}
        </td>
        <td class="tw:whitespace-nowrap">
          {attrs.route.communityName ? (
            <span class="tw:d-badge tw:d-badge-soft tw:d-badge-secondary">
              {attrs.route.communityName}
            </span>
          ) : (
            missingValue()
          )}
        </td>
      </tr>
    );
  }
}

export default RouteRow;
