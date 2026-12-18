import { AbstractRepository } from './AbstractRepository';
import { getUiConfig } from '../config';
import { Route, type RouteData } from '../models/Route';
import * as v from '../validate';

const parseRoute = v.object<RouteData>({
  name: v.string,
  id: v.maybe(v.string),
  src: v.maybe(v.string),
  dst: v.maybe(v.string),
  community_name: v.maybe(v.string),
});

export class RouteRepository extends AbstractRepository {
  public constructor() {
    super('the route registry', () => getUiConfig().routeRegistryUrl);
  }

  public async getAllRoutes(): Promise<Route[]> {
    const routes = await this.get('/api/v1/route', v.list(parseRoute));

    return routes.map((route) => new Route(route));
  }
}
