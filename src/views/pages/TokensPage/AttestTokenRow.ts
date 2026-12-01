import m from 'mithril';
import { DateTime } from 'luxon';
import { faCheck, faTrashCan } from '@fortawesome/free-solid-svg-icons';
import type { Token } from '../../../models/Token';
import { TokenRepository } from '../../../repositories/TokenRepository';
import { Component } from '../../Component';
import Icon from '../../shared/Icon';

const tokenRepo = new TokenRepository();

interface AttestTokenRowAttrs {
  token: Token;
}

type Outcome = 'pending' | 'kept' | 'deleted';
type PendingAction = 'keep' | 'delete' | null;

class AttestTokenRow extends Component<AttestTokenRowAttrs> {
  private outcome: Outcome = 'pending';
  private pendingAction: PendingAction = null;
  private error: string | null = null;

  private async keepToken(): Promise<void> {
    this.pendingAction = 'keep';
    this.error = null;
    m.redraw();
    try {
      await tokenRepo.attestToken(this.attrs.token);
      this.outcome = 'kept';
    } catch (error: unknown) {
      this.error =
        error instanceof Error ? error.message : 'Unable to attest token.';
    } finally {
      this.pendingAction = null;
    }
  }

  private async deleteToken(): Promise<void> {
    this.pendingAction = 'delete';
    this.error = null;
    m.redraw();
    try {
      await tokenRepo.deleteToken(this.attrs.token);
      this.outcome = 'deleted';
    } catch (error: unknown) {
      this.error =
        error instanceof Error ? error.message : 'Unable to delete token.';
    } finally {
      this.pendingAction = null;
    }
  }

  protected render(): m.Children {
    const { token } = this.attrs;
    const expired = token.isExpired();
    const notYetValid = token.isNotYetValid();
    const expDate = token.exp
      ? DateTime.fromSeconds(token.exp).toISODate()
      : null;

    let control: m.Children;
    if (this.outcome === 'kept') {
      control = m(
        'span',
        {
          class:
            'tw:d-badge tw:d-badge-soft tw:d-badge-success tw:gap-1.5 tw:whitespace-nowrap',
          'data-testid': 'attest-token-status',
        },
        [m(Icon, { icon: faCheck, class: 'tw:h-3 tw:w-3' }), 'Kept']
      );
    } else if (this.outcome === 'deleted') {
      control = m(
        'span',
        {
          class: 'tw:d-badge tw:d-badge-soft tw:gap-1.5 tw:whitespace-nowrap',
          'data-testid': 'attest-token-status',
        },
        [m(Icon, { icon: faTrashCan, class: 'tw:h-3 tw:w-3' }), 'Deleted']
      );
    } else if (expired) {
      control = m(
        'span',
        {
          class: 'tw:d-badge tw:d-badge-ghost',
          'data-testid': 'attest-token-status',
        },
        'Expired'
      );
    } else if (notYetValid) {
      control = m(
        'span',
        {
          class: 'tw:d-badge tw:d-badge-ghost',
          'data-testid': 'attest-token-status',
        },
        'Not Yet Valid'
      );
    } else if (token.id === null) {
      control = m(
        'span',
        {
          class: 'tw:d-badge tw:d-badge-ghost',
          'data-testid': 'attest-token-status',
        },
        'Unavailable'
      );
    } else {
      const isSubmitting = this.pendingAction !== null;

      control = m('div', { class: 'tw:flex tw:gap-2' }, [
        m(
          'button',
          {
            class: 'tw:d-btn tw:d-btn-sm tw:d-btn-primary',
            'data-testid': 'attest-token-keep-button',
            disabled: isSubmitting,
            onclick: () => this.keepToken(),
          },
          [
            m(Icon, { icon: faCheck, class: 'tw:h-3 tw:w-3' }),
            this.pendingAction === 'keep' ? 'Keeping...' : 'Still in use, keep',
          ]
        ),
        m(
          'button',
          {
            class: 'tw:d-btn tw:d-btn-sm tw:d-btn-soft tw:d-btn-error',
            'data-testid': 'attest-token-delete-button',
            disabled: isSubmitting,
            onclick: () => this.deleteToken(),
          },
          [
            m(Icon, { icon: faTrashCan, class: 'tw:h-3 tw:w-3' }),
            this.pendingAction === 'delete' ? 'Deleting...' : 'Unused, delete',
          ]
        ),
      ]);
    }

    return m(
      'div',
      {
        class:
          'tw:flex tw:flex-col tw:gap-2 tw:rounded-box tw:border tw:border-base-300 tw:p-3',
        'data-testid': `attest-token-row-${token.name}`,
      },
      [
        m(
          'div',
          {
            class:
              'tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3',
          },
          [
            m('div', { class: 'tw:flex tw:flex-col' }, [
              m('span', { class: 'tw:font-medium' }, token.name),
              m(
                'span',
                { class: 'tw:text-xs tw:tabular-nums tw:text-base-content/70' },
                expDate ? `Expires ${expDate}` : 'No expiration'
              ),
            ]),
            control,
          ]
        ),
        this.error &&
          m(
            'div',
            {
              class:
                'tw:d-alert tw:d-alert-error tw:d-alert-soft tw:py-2 tw:text-sm',
              role: 'alert',
            },
            this.error
          ),
      ]
    );
  }
}

export default AttestTokenRow;
