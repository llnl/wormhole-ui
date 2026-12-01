import m from 'mithril';
import { faLink } from '@fortawesome/free-solid-svg-icons';
import { RouteRepository } from '../../../repositories/RouteRepository';
import type { Route } from '../../../models/Route';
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

interface RouteTableState {
  routes: Route[];
  loaded: boolean;
  error: string | null;
}

const RouteTable: m.Component<Record<string, never>, RouteTableState> = {
  oninit: ({ state }) => {
    state.routes = [];
    state.loaded = false;
    state.error = null;
    void routeRepo
      .getAllRoutes()
      .then((routes) => {
        state.routes = routes;
        state.loaded = true;
      })
      .catch((error: unknown) => {
        state.error =
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred.';
      });
  },
  view: ({ state }) => {
    const routes: Route[] = routeSort.apply(state.routes);
    return m(DataTable, {
      columns: [
        m(
          SortableHeader,
          { column: routeSort.column('name'), class: 'tw:w-full' },
          'Name'
        ),
        m(
          SortableHeader,
          { column: routeSort.column('src'), class: 'tw:whitespace-nowrap' },
          'Public URL'
        ),
        m(
          SortableHeader,
          { column: routeSort.column('dst'), class: 'tw:whitespace-nowrap' },
          'Destination'
        ),
        m(
          SortableHeader,
          {
            column: routeSort.column('community'),
            class: 'tw:whitespace-nowrap',
          },
          'Community'
        ),
      ],
      rows: routes.map((route: Route) =>
        m(RouteRow, { key: route.id ?? route.name, route })
      ),
      // Nothing until the routes arrive, so the empty state doesn't flash
      // before the rows.
      message:
        routes.length === 0 &&
        (state.error !== null
          ? m(LoadError, {
              message: `Unable to load routes: ${state.error}`,
              testid: 'routes-load-error',
            })
          : state.loaded &&
            m(EmptyState, {
              icon: faLink,
              title: 'No routes online',
              hint: [
                "Services appear here while they're open with ",
                m(
                  'code',
                  {
                    class:
                      'tw:rounded tw:border tw:border-base-300 tw:bg-base-200 tw:px-1.5 tw:py-0.5 tw:font-mono tw:text-xs tw:text-base-content',
                  },
                  'wh open'
                ),
                '.',
              ],
              testid: 'empty-routes-message',
            })),
    });
  },
};

export default RouteTable;
