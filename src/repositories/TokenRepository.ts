import { AbstractRepository, HttpError } from './AbstractRepository';
import { getConfig, getUiConfig } from '../config';
import { Token, type TokenData } from '../models/Token';
import type {
  CreateTokenResponse,
  AttestTokensRequest,
} from '../token-service-api-bodies';
import * as v from '../validate';

const parseToken = v.object<TokenData>({
  name: v.string,
  id: v.maybe(v.string),
  iat: v.maybe(v.number),
  nbf: v.maybe(v.number),
  exp: v.maybe(v.number),
  paths: v.maybe(v.list(v.string)),
  scopes: v.maybe(v.list(v.string)),
  rotatable: v.maybe(v.boolean),
});
const parseCreatedToken: v.Parser<CreateTokenResponse> = v.string;

export class TokenRepository extends AbstractRepository {
  public constructor() {
    super('the token service', () => getUiConfig().tokenServiceUrl);
  }

  public async getAllTokens(): Promise<Token[]> {
    const tokens = await this.get('/api/v1/token', v.list(parseToken));
    const { sessionTokenName } = getConfig().tokenService;

    return tokens
      .filter((token) => token.name !== sessionTokenName)
      .map((token) => new Token(token));
  }

  public async createToken(token: Token): Promise<string> {
    const data: Record<string, string> = { name: token.name };

    if (token.nbf !== null) {
      data.nbf = token.nbf.toString();
    }
    if (token.exp !== null) {
      data.exp = token.exp.toString();
    }

    return await this.post('/api/v1/token', parseCreatedToken, data);
  }

  public async deleteToken(token: Token): Promise<void> {
    try {
      await this.delete('/api/v1/token', { name: token.name });
    } catch (error: unknown) {
      // Already deleted, for example from another tab.
      if (!(error instanceof HttpError && error.status === 404)) {
        throw error;
      }
    }
  }

  public async attestToken(token: Token): Promise<void> {
    if (token.id === null) {
      throw new Error('Token has no id.');
    }
    const data: AttestTokensRequest = { ids: [token.id] };
    await this.patch('/api/v1/token/attestation', data);
  }
}
