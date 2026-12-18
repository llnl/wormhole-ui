import { AbstractRepository } from './AbstractRepository';
import { UiConfig, type UiConfigSchema } from '../models/UiConfig';
import * as v from '../validate';

const parseConfig = v.object<UiConfigSchema>({
  tokenServiceUrl: v.string,
  routeRegistryUrl: v.string,
  loginUrl: v.string,
});

export class UiConfigRepository extends AbstractRepository {
  public constructor() {
    // Relative, so config.json resolves against <base href>.
    super('config.json', () => '');
  }

  public async getConfig(): Promise<UiConfig> {
    return new UiConfig(await this.get('config.json', parseConfig));
  }
}
