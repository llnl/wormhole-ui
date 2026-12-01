import m from 'mithril';
import { faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import { TokenRepository } from '../../../repositories/TokenRepository';
import type { Token } from '../../../models/Token';
import { getConfig } from '../../../config';
import { Component } from '../../Component';
import Dialog from '../../shared/Dialog';
import Icon from '../../shared/Icon';
import AttestTokenRow from './AttestTokenRow';

const tokenRepo = new TokenRepository();

type Step = 'closed' | 'acknowledgement' | 'list';

interface AttestTokensButtonAttrs {
  onclose: () => void;
}

const formatDays = (days: number): string =>
  `${String(days)} ${days === 1 ? 'day' : 'days'}`;

class AttestTokensButton extends Component<AttestTokensButtonAttrs> {
  private step: Step = 'closed';
  private tokens: Token[] = [];
  private isLoading = false;
  private error: string | null = null;

  private finish(): void {
    this.step = 'closed';
    this.attrs.onclose();
  }

  private async acknowledge(): Promise<void> {
    this.isLoading = true;
    this.error = null;
    m.redraw();
    try {
      this.tokens = await tokenRepo.getAllTokens();
      this.step = 'list';
    } catch (error: unknown) {
      this.error =
        error instanceof Error ? error.message : 'Unable to load tokens.';
    } finally {
      this.isLoading = false;
    }
  }

  protected render(): m.Children {
    return [
      m(
        'button',
        {
          class: 'tw:d-btn tw:gap-2 tw:hover:bg-base-300',
          'data-testid': 'attest-tokens-button',
          onclick: () => {
            this.step = 'acknowledgement';
            this.error = null;
          },
        },
        [
          m(Icon, { icon: faShieldHalved, class: 'tw:h-3.5 tw:w-3.5' }),
          'Attest Tokens',
        ]
      ),

      this.step !== 'closed' &&
        m(
          Dialog,
          {
            title: 'Token Attestation',
            wide: this.step === 'list',
            pending: this.isLoading,
            onclose: () => {
              this.finish();
            },
          },
          this.step === 'acknowledgement'
            ? [
                m(
                  'p',
                  { class: 'tw:mt-3 tw:text-sm tw:text-base-content/80' },
                  'You must verify that each token is still needed at least ' +
                    `once every ${formatDays(getConfig().tokenService.maxTokenLifetimeDays)}, ` +
                    'or it will expire. On the next screen, you will confirm ' +
                    'each token individually.'
                ),
                this.error &&
                  m(
                    'div',
                    {
                      class:
                        'tw:d-alert tw:d-alert-error tw:d-alert-soft tw:mt-4 tw:text-sm',
                      role: 'alert',
                    },
                    this.error
                  ),
                m('div', { class: 'tw:d-modal-action tw:mt-6' }, [
                  m(
                    'button',
                    {
                      class: 'tw:d-btn tw:d-btn-ghost tw:hover:bg-base-300',
                      type: 'button',
                      'data-testid': 'attest-cancel-button',
                      autofocus: true,
                      disabled: this.isLoading,
                      'data-close': true,
                    },
                    'Cancel'
                  ),
                  m(
                    'button',
                    {
                      class: 'tw:d-btn tw:d-btn-primary',
                      type: 'button',
                      'data-testid': 'attest-acknowledge-button',
                      disabled: this.isLoading,
                      onclick: () => this.acknowledge(),
                    },
                    this.isLoading ? 'Loading...' : 'I Acknowledge, Continue'
                  ),
                ]),
              ]
            : [
                m(
                  'p',
                  {
                    class: 'tw:mt-1 tw:mb-4 tw:text-sm tw:text-base-content/70',
                  },
                  'Keep the tokens you still use and delete the rest.'
                ),
                m(
                  'div',
                  {
                    class:
                      'tw:flex tw:flex-col tw:gap-3 tw:max-h-96 tw:overflow-y-auto',
                  },
                  this.tokens.length > 0
                    ? this.tokens.map((token: Token) =>
                        m(AttestTokenRow, {
                          key: token.id ?? token.name,
                          token,
                        })
                      )
                    : m(
                        'div',
                        {
                          class:
                            'tw:text-center tw:py-8 tw:text-base-content/70',
                          'data-testid': 'attest-empty-message',
                        },
                        'No tokens to display'
                      )
                ),
                m('div', { class: 'tw:d-modal-action tw:mt-6' }, [
                  m(
                    'button',
                    {
                      class: 'tw:d-btn tw:d-btn-primary',
                      type: 'button',
                      'data-testid': 'attest-done-button',
                      'data-close': true,
                    },
                    'Done'
                  ),
                ]),
              ]
        ),
    ];
  }
}

export default AttestTokensButton;
