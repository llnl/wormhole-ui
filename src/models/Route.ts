import { AbstractModel } from './AbstractModel';
import type { ListRoutesResponse } from '../route-registry-api-bodies';

type RouteSchema = ListRoutesResponse[number];

export type RouteData = Pick<
  RouteSchema,
  'name' | 'id' | 'src' | 'dst' | 'community_name'
>;

export class Route extends AbstractModel {
  name: string;
  id: string | null;
  src: string | null;
  dst: string | null;
  communityName: string | null;

  constructor(data: RouteData) {
    super();
    this.name = data.name;
    this.id = data.id ?? null;
    this.src = data.src ?? null;
    this.dst = data.dst ?? null;
    this.communityName = data.community_name ?? null;
  }
}
