import m from 'mithril';
import type { Token } from '../../../models/Token';
import { Component } from '../../Component';
import Dialog from '../../shared/Dialog';

interface DeleteTokensDialogAttrs {
  tokens: Token[];
  pending: boolean;
  error: string | null;
  onconfirm: () => void;
  /** Called when the user closes the dialog. */
  onclose: () => void;
}

const descriptionId = 'delete-tokens-description';

export const describeTokens = (tokens: Token[]): string =>
  tokens.length === 1 ? 'token' : `${String(tokens.length)} tokens`;

/** Asks before deleting one or more tokens. */
class DeleteTokensDialog extends Component<DeleteTokensDialogAttrs> {
  protected render(): m.Children {
    const { attrs } = this;
    const { tokens, pending } = attrs;
    const what = describeTokens(tokens);
    return (
      <Dialog
        title={`Delete ${what}?`}
        describedBy={descriptionId}
        pending={pending}
        onclose={attrs.onclose}
      >
        {tokens.length === 1 ? (
          <p id={descriptionId} class="tw:mt-4 tw:wrap-anywhere">
            <strong>{tokens[0].name}</strong> will be permanently deleted.
          </p>
        ) : (
          [
            <p id={descriptionId} class="tw:mt-4">
              These tokens will be permanently deleted:
            </p>,
            <ul
              class="tw:mt-3 tw:max-h-48 tw:overflow-y-auto tw:rounded-box tw:border tw:border-base-300 tw:bg-base-200 tw:px-4 tw:py-2 tw:text-sm tw:wrap-anywhere"
              data-testid="delete-tokens-list"
            >
              {tokens.map((token) => (
                <li key={token.name} class="tw:py-0.5">
                  {token.name}
                </li>
              ))}
            </ul>,
          ]
        )}
        {attrs.error && (
          <div
            class="tw:d-alert tw:d-alert-error tw:d-alert-soft tw:mt-4 tw:text-sm"
            role="alert"
          >
            {attrs.error}
          </div>
        )}
        <div class="tw:d-modal-action tw:mt-6">
          <button
            class="tw:d-btn tw:d-btn-ghost tw:hover:bg-base-300"
            type="button"
            autofocus
            disabled={pending}
            data-close
          >
            Cancel
          </button>
          <button
            class="tw:d-btn tw:d-btn-error"
            type="button"
            data-testid="confirm-delete-button"
            disabled={pending}
            onclick={attrs.onconfirm}
          >
            {/* Both labels take up space, so the buttons don't shift under
                the pointer when the label changes. */}
            <span class="tw:grid">
              <span
                class={`tw:col-start-1 tw:row-start-1 ${pending ? 'tw:invisible' : ''}`}
              >
                {`Delete ${what}`}
              </span>
              <span
                class={`tw:col-start-1 tw:row-start-1 ${pending ? '' : 'tw:invisible'}`}
              >
                Deleting...
              </span>
            </span>
          </button>
        </div>
      </Dialog>
    );
  }
}

export default DeleteTokensDialog;
