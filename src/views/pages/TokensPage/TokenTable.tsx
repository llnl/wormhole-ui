import m from 'mithril';
import { DateTime } from 'luxon';
import { faKey, faTrashCan, faXmark } from '@fortawesome/free-solid-svg-icons';
import { TokenRepository } from '../../../repositories/TokenRepository';
import {
  EXPIRING_SOON_DAYS,
  type Token,
  type TokenStatus,
} from '../../../models/Token';
import { Component } from '../../Component';
import TokenRow, { checkboxClass } from './TokenRow';
import DeleteTokensDialog, { describeTokens } from './DeleteTokensDialog';
import DataTable, { EmptyState, LoadError } from '../../shared/DataTable';
import FilterBar from '../../shared/FilterBar';
import Icon from '../../shared/Icon';
import SortableHeader from '../../shared/SortableHeader';
import { TableSort } from '../../shared/TableSort';

const tokenRepo: TokenRepository = new TokenRepository();

const columns = {
  name: (token: Token) => token.name,
  iat: (token: Token) => token.iat,
  nbf: (token: Token) => token.nbf,
  exp: (token: Token) => token.exp,
};

interface TokenFilter {
  key: string;
  label: string;
  shortLabel?: string;
  matches: (token: Token, now: DateTime) => boolean;
  sort: TableSort<Token, keyof typeof columns>;
  emptyMessage: string;
  emptyHint?: string;
  impliedStatus?: TokenStatus;
}

const createHint = 'Create a token to use the Wormhole CLI.';

// Module-level so the sorts survive TokensPage re-keying this table.
const filters: TokenFilter[] = [
  {
    key: 'active',
    label: 'Active',
    matches: (token, now) => !token.isExpired(now),
    sort: new TableSort(columns, 'iat', 'descending'),
    emptyMessage: 'No active tokens',
    emptyHint: createHint,
  },
  {
    key: 'expiring-soon',
    label: 'Expiring Soon',
    shortLabel: 'Expiring',
    matches: (token, now) => token.isExpiringSoon(now),
    sort: new TableSort(columns, 'exp', 'ascending'),
    emptyMessage: `Nothing expires in the next ${String(EXPIRING_SOON_DAYS)} days`,
    impliedStatus: 'expiring-soon',
  },
  {
    key: 'expired',
    label: 'Expired',
    matches: (token, now) => token.isExpired(now),
    sort: new TableSort(columns, 'exp', 'descending'),
    emptyMessage: 'No expired tokens',
    impliedStatus: 'expired',
  },
  {
    key: 'all',
    label: 'All',
    matches: () => true,
    sort: new TableSort(columns, 'iat', 'descending'),
    emptyMessage: 'No tokens to display',
    emptyHint: createHint,
  },
];
const defaultFilter = filters[0];

const filterHref = (filter: TokenFilter): string =>
  filter === defaultFilter ? '/tokens' : `/tokens?filter=${filter.key}`;

const selectAll = 'thead input[type="checkbox"]:enabled';
const currentFilter = '[aria-current="page"]';
const rowDelete = (row: string): string =>
  `tbody > tr:${row} td:last-child button`;

// Outlined, so neither action overpowers the count beside them. The fill
// outranks daisyUI's hover, so each button brings its own.
const selectionButtonClass =
  'tw:d-btn tw:d-btn-sm tw:gap-1.5 tw:border-base-300 tw:bg-base-100 tw:font-normal';

interface Deletion {
  tokens: Token[];
  pending: boolean;
  error: string | null;
  /** Where focus goes once the tokens are gone. The first match wins. */
  refocus: string[];
}

class TokenTable extends Component {
  private tokens: Token[] = [];
  private loaded = false;
  private error: string | null = null;
  /** Belongs to one filter, so switching filters starts afresh. */
  private selection: { filter: string; names: Set<string> } = {
    filter: '',
    names: new Set(),
  };
  private deletion: Deletion | null = null;
  /** Where focus goes if the focused element is gone after the next redraw. */
  private refocus: string[] = [];
  /** Announced to screen readers, since a deleted row leaves no trace. */
  private status = '';

  oninit(): void {
    void tokenRepo
      .getAllTokens()
      .then((tokens) => {
        this.tokens = tokens;
        this.loaded = true;
      })
      .catch((error: unknown) => {
        this.error =
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred.';
      });
  }

  onupdate({ dom }: m.CVnodeDOM<Record<string, never>>): void {
    const selectors = this.refocus;
    this.refocus = [];
    if (document.activeElement === document.body) {
      selectors
        .map((selector) => dom.querySelector<HTMLElement>(selector))
        .find((element) => element !== null)
        ?.focus();
    }
  }

  private askToDelete(tokens: Token[], refocus: string[]): void {
    this.status = '';
    this.deletion = { tokens, pending: false, error: null, refocus };
  }

  private async deleteTokens(deletion: Deletion): Promise<void> {
    const { tokens } = deletion;
    this.deletion = { ...deletion, pending: true, error: null };
    const results = await Promise.allSettled(
      tokens.map((token) => tokenRepo.deleteToken(token))
    );
    const failed: Token[] = [];
    const reasons = new Set<string>();
    results.forEach((result, i) => {
      if (result.status === 'rejected') {
        failed.push(tokens[i]);
        reasons.add(
          result.reason instanceof Error
            ? result.reason.message
            : 'An unexpected error occurred.'
        );
      }
    });
    this.tokens = this.tokens.filter(
      (token) => !tokens.includes(token) || failed.includes(token)
    );
    if (failed.length === 0) {
      this.deletion = null;
      this.refocus = deletion.refocus;
      this.status = `Deleted ${
        tokens.length === 1 ? tokens[0].name : describeTokens(tokens)
      }`;
      return;
    }
    this.deletion = {
      ...deletion,
      tokens: failed,
      pending: false,
      error: `Unable to delete ${
        failed.length === tokens.length
          ? describeTokens(tokens)
          : `${String(failed.length)} of ${String(tokens.length)} tokens`
      }: ${[...reasons].join('; ')}`,
    };
  }

  protected render(): m.Children {
    const now = DateTime.now();
    const selected =
      filters.find((filter) => filter.key === m.route.param('filter')) ??
      defaultFilter;
    const { sort } = selected;
    const tokens: Token[] = sort.apply(
      this.tokens.filter((token) => selected.matches(token, now))
    );
    if (this.selection.filter !== selected.key) {
      this.selection = { filter: selected.key, names: new Set() };
      // Browser navigation gets past the modal dialog, and the rows it was
      // opened from are no longer the ones its refocus points at.
      if (this.deletion?.pending) {
        this.deletion.refocus = [currentFilter];
      } else if (this.deletion) {
        this.deletion = null;
        this.refocus = [currentFilter];
      }
    }
    const chosen = tokens.filter((token) =>
      this.selection.names.has(token.name)
    );
    const choose = (chosenTokens: Token[]): void => {
      this.selection.names = new Set(chosenTokens.map((token) => token.name));
    };
    // One root, so onupdate's refocus lookups stay scoped to this table.
    return (
      <div>
        <DataTable
          header={
            <div class="tw:grid">
              <FilterBar
                label="Filter tokens"
                // Lines the first tab's label up with the first column. The
                // inset is inside the scrolling tabs, so they scroll out at
                // the card's edges. The underline overlaps the band's border.
                // While rows are selected, the selection bar covers the tabs,
                // which keep their place and scroll position.
                class={`tw:col-start-1 tw:row-start-1 tw:-mb-px tw:pl-1 tw:max-sm:pl-2.5 ${chosen.length > 0 ? 'tw:invisible' : ''}`}
                options={filters.map((filter) => ({
                  key: filter.key,
                  label: filter.label,
                  shortLabel: filter.shortLabel,
                  href: filterHref(filter),
                  count: this.loaded
                    ? this.tokens.filter((token) => filter.matches(token, now))
                        .length
                    : undefined,
                  selected: filter === selected,
                }))}
              />
              {chosen.length > 0 && (
                <div
                  // Starts where the tabs' labels do.
                  class="tw:col-start-1 tw:row-start-1 tw:flex tw:items-center tw:gap-2 tw:pl-4"
                  data-testid="selection-bar"
                >
                  <span
                    class="tw:mr-1 tw:text-sm tw:font-medium"
                    aria-live="polite"
                  >
                    {`${String(chosen.length)} selected`}
                  </span>
                  <button
                    class={`${selectionButtonClass} tw:hover:bg-base-200`}
                    aria-label="Clear selection"
                    onclick={() => {
                      choose([]);
                      this.refocus = [currentFilter];
                    }}
                  >
                    <Icon icon={faXmark} class="tw:h-3.5 tw:w-3.5" />
                    Clear
                  </button>
                  <button
                    // Mixed with the text color, so the red reads as a label
                    // rather than an alert.
                    class={`${selectionButtonClass} tw:text-[color-mix(in_oklab,var(--color-error)_55%,var(--color-base-content))] tw:hover:bg-error/10`}
                    aria-label="Delete selected tokens"
                    onclick={() => {
                      this.askToDelete(chosen, [selectAll, currentFilter]);
                    }}
                  >
                    <Icon icon={faTrashCan} class="tw:h-3.5 tw:w-3.5" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          }
          caption={`${selected.label} tokens`}
          columns={[
            <th class="tw:w-0 tw:pr-0">
              <input
                type="checkbox"
                class={checkboxClass}
                aria-label={
                  selected.key === 'all'
                    ? 'Select all tokens'
                    : `Select all ${selected.label.toLowerCase()} tokens`
                }
                data-testid="select-all"
                checked={tokens.length > 0 && chosen.length === tokens.length}
                indeterminate={
                  chosen.length > 0 && chosen.length < tokens.length
                }
                disabled={tokens.length === 0}
                onchange={(event: Event) => {
                  choose(
                    (event.currentTarget as HTMLInputElement).checked
                      ? tokens
                      : []
                  );
                }}
              />
            </th>,
            // Keeps names from breaking at every hyphen on narrow screens.
            <SortableHeader
              column={sort.column('name')}
              class="tw:w-full tw:min-w-44"
            >
              Name
            </SortableHeader>,
            <SortableHeader
              column={sort.column('iat')}
              class="tw:whitespace-nowrap"
            >
              Issued At
            </SortableHeader>,
            <SortableHeader
              column={sort.column('nbf')}
              class="tw:whitespace-nowrap"
            >
              Not Before
            </SortableHeader>,
            <SortableHeader
              column={sort.column('exp')}
              class="tw:whitespace-nowrap"
            >
              Expiration
            </SortableHeader>,
            // Holds the Delete button's width even when no rows are shown, so
            // the columns don't shift between filters.
            <th class="tw:min-w-28">
              <span class="tw:sr-only">Actions</span>
            </th>,
          ]}
          rows={tokens.map((token: Token, index) => (
            <TokenRow
              key={token.id ?? token.name}
              token={token}
              now={now}
              hiddenStatus={selected.impliedStatus}
              selected={chosen.includes(token)}
              onselect={(isSelected: boolean) => {
                // From the live selection, not this render's, in case two
                // toggles land before a redraw.
                if (isSelected) {
                  this.selection.names.add(token.name);
                } else {
                  this.selection.names.delete(token.name);
                }
              }}
              ondelete={() => {
                // The next row moves up into this one's place.
                this.askToDelete(
                  [token],
                  [
                    rowDelete(`nth-child(${String(index + 1)})`),
                    rowDelete('last-child'),
                    selectAll,
                    currentFilter,
                  ]
                );
              }}
            />
          ))}
          message={
            tokens.length === 0 &&
            (this.error !== null ? (
              <LoadError
                message={`Unable to load tokens: ${this.error}`}
                testid="tokens-load-error"
              />
            ) : (
              this.loaded && (
                <EmptyState
                  icon={faKey}
                  title={selected.emptyMessage}
                  hint={selected.emptyHint}
                  testid="empty-tokens-message"
                />
              )
            ))
          }
        />
        {this.deletion && (
          <DeleteTokensDialog
            tokens={this.deletion.tokens}
            pending={this.deletion.pending}
            error={this.deletion.error}
            onconfirm={() => {
              // A second click can land before the button is disabled.
              if (this.deletion && !this.deletion.pending) {
                void this.deleteTokens(this.deletion);
              }
            }}
            onclose={() => {
              this.deletion = null;
            }}
          />
        )}
        <p class="tw:sr-only" role="status">
          {this.status}
        </p>
      </div>
    );
  }
}

export default TokenTable;
