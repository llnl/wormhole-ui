import { AbstractRepository } from './AbstractRepository';
import { getUiConfig } from '../config';
import { TokenServiceConfig } from '../models/TokenServiceConfig';
import type { GetTokenServiceConfigResponse } from '../token-service-api-bodies';
import * as v from '../validate';

const parseConfig = v.object<GetTokenServiceConfigResponse>({
  token: v.object({ session_name: v.string, max_lifetime_days: v.number }),
});

export class TokenServiceConfigRepository extends AbstractRepository {
  public constructor() {
    super('the token service', () => getUiConfig().tokenServiceUrl);
  }

  public async getConfig(): Promise<TokenServiceConfig> {
    const config = await this.get('/api/v1/config', parseConfig);

    return new TokenServiceConfig(config);
  }
}
