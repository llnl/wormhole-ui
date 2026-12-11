import m from 'mithril';
import { Component } from '../Component';
import CreateTokenButton from './TokensPage/CreateTokenButton';
import CreatedTokenAlert from './TokensPage/CreatedTokenAlert';
import AttestTokensButton from './TokensPage/AttestTokensButton';
import TokenTable from './TokensPage/TokenTable';
import PageHeader from '../shared/PageHeader';

class TokensPage extends Component {
  private tokenTableKey = 0;
  private createdToken: string | null = null;

  protected render(): m.Children {
    const children: m.Children = [
      <PageHeader key="page-header" title="Tokens">
        <AttestTokensButton
          onclose={() => {
            this.tokenTableKey += 1;
          }}
        />
        <CreateTokenButton
          oncreated={(createdToken: string) => {
            this.createdToken = createdToken;
            this.tokenTableKey += 1;
            // Switch to the default filter, where new tokens normally
            // appear.
            if (m.route.get() !== '/tokens') {
              m.route.set('/tokens', undefined, { replace: true });
            }
          }}
        />
      </PageHeader>,
    ];

    if (this.createdToken) {
      children.push(
        <CreatedTokenAlert
          key="created-token-alert"
          token={this.createdToken}
          ondismiss={() => {
            this.createdToken = null;
          }}
        />
      );
    }

    children.push(
      <div key={`token-table-${String(this.tokenTableKey)}`}>
        <TokenTable />
      </div>
    );

    return children;
  }
}

export default TokensPage;
