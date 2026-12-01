import m from 'mithril';
import { faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import { TokenRepository } from '../../../repositories/TokenRepository';
import type { Token } from '../../../models/Token';
import { getConfig } from '../../../config';
import Dialog from '../../shared/Dialog';
import Icon from '../../shared/Icon';
import AttestTokenRow from './AttestTokenRow';

const tokenRepo = new TokenRepository();

type Step = 'closed' | 'acknowledgement' | 'list';

interface AttestTokensButtonAttrs {
  onclose: () => void;
}

interface AttestTokensButtonState {
  step: Step;
  tokens: Token[];
  isLoading: boolean;
  error: string | null;
}

const formatDays = (days: number): string =>
  `${String(days)} ${days === 1 ? 'day' : 'days'}`;

const AttestTokensButton: m.Component<
  AttestTokensButtonAttrs,
  AttestTokensButtonState
> = {
  oninit: ({ state }) => {
    state.step = 'closed';
    state.tokens = [];
    state.isLoading = false;
    state.error = null;
  },
  view: ({ attrs, state }) => {
    const finish = (): void => {
      state.step = 'closed';
      attrs.onclose();
    };
    return [
      m(
        'button',
        {
          class: 'tw:d-btn tw:gap-2 tw:hover:bg-base-300',
          'data-testid': 'attest-tokens-button',
          onclick: () => {
            state.step = 'acknowledgement';
            state.error = null;
          },
        },
        [
          m(Icon, { icon: faShieldHalved, class: 'tw:h-3.5 tw:w-3.5' }),
          'Attest Tokens',
        ]
      ),

      state.step !== 'closed' &&
        m(
          Dialog,
          {
            title: 'Token Attestation',
            wide: state.step === 'list',
            pending: state.isLoading,
            onclose: finish,
          },
          state.step === 'acknowledgement'
            ? [
                m(
                  'p',
                  { class: 'tw:mt-3 tw:text-sm tw:text-base-content/80' },
                  'You must verify that each token is still needed at least ' +
                    `once every ${formatDays(getConfig().tokenService.maxTokenLifetimeDays)}, ` +
                    'or it will expire. On the next screen, you will confirm ' +
                    'each token individually.'
                ),
                state.error &&
                  m(
                    'div',
                    {
                      class:
                        'tw:d-alert tw:d-alert-error tw:d-alert-soft tw:mt-4 tw:text-sm',
                      role: 'alert',
                    },
                    state.error
                  ),
                m('div', { class: 'tw:d-modal-action tw:mt-6' }, [
                  m(
                    'button',
                    {
                      class: 'tw:d-btn tw:d-btn-ghost tw:hover:bg-base-300',
                      type: 'button',
                      'data-testid': 'attest-cancel-button',
                      autofocus: true,
                      disabled: state.isLoading,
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
                      disabled: state.isLoading,
                      onclick: async () => {
                        state.isLoading = true;
                        state.error = null;
                        m.redraw();
                        try {
                          state.tokens = await tokenRepo.getAllTokens();
                          state.step = 'list';
                        } catch (error: unknown) {
                          state.error =
                            error instanceof Error
                              ? error.message
                              : 'Unable to load tokens.';
                        } finally {
                          state.isLoading = false;
                        }
                      },
                    },
                    state.isLoading ? 'Loading...' : 'I Acknowledge, Continue'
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
                  state.tokens.length > 0
                    ? state.tokens.map((token: Token) =>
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
  },
};

export default AttestTokensButton;
