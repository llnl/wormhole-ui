import m from 'mithril';
import { faLink } from '@fortawesome/free-solid-svg-icons';
import { RouteRepository } from '../../../repositories/RouteRepository';
import type { Route } from '../../../models/Route';
import { Component } from '../../Component';
import RouteRow from './RouteRow';
import DataTable, { EmptyState, LoadError } from '../../shared/DataTable';
import SortableHeader from '../../shared/SortableHeader';
import { TableSort } from '../../shared/TableSort';

const routeRepo: RouteRepository = new RouteRepository();

const routeSort = new TableSort(
  {
    name: (route: Route) => route.name,
    src: (route: Route) => route.src,
    dst: (route: Route) => route.dst,
    community: (route: Route) => route.communityName,
  },
  'name'
);

class RouteTable extends Component {
  private routes: Route[] = [];
  private loaded = false;
  private error: string | null = null;

  oninit(): void {
    void routeRepo
      .getAllRoutes()
      .then((routes) => {
        this.routes = routes;
        this.loaded = true;
      })
      .catch((error: unknown) => {
        this.error =
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred.';
      });
  }

  protected render(): m.Children {
    const routes: Route[] = routeSort.apply(this.routes);
    return (
      <DataTable
        columns={[
          <SortableHeader column={routeSort.column('name')} class="tw:w-full">
            Name
          </SortableHeader>,
          <SortableHeader
            column={routeSort.column('src')}
            class="tw:whitespace-nowrap"
          >
            Public URL
          </SortableHeader>,
          <SortableHeader
            column={routeSort.column('dst')}
            class="tw:whitespace-nowrap"
          >
            Destination
          </SortableHeader>,
          <SortableHeader
            column={routeSort.column('community')}
            class="tw:whitespace-nowrap"
          >
            Community
          </SortableHeader>,
        ]}
        rows={routes.map((route: Route) => (
          <RouteRow key={route.id ?? route.name} route={route} />
        ))}
        // Nothing until the routes arrive, so the empty state doesn't flash
        // before the rows.
        message={
          routes.length === 0 &&
          (this.error !== null ? (
            <LoadError
              message={`Unable to load routes: ${this.error}`}
              testid="routes-load-error"
            />
          ) : (
            this.loaded && (
              <EmptyState
                icon={faLink}
                title="No routes online"
                hint={[
                  "Services appear here while they're open with ",
                  <code class="tw:rounded tw:border tw:border-base-300 tw:bg-base-200 tw:px-1.5 tw:py-0.5 tw:font-mono tw:text-xs tw:text-base-content">
                    wh open
                  </code>,
                  '.',
                ]}
                testid="empty-routes-message"
              />
            )
          ))
        }
      />
    );
  }
}

export default RouteTable;
