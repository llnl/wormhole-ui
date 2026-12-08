import m from 'mithril';
import { DateTime } from 'luxon';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { Token } from '../../../models/Token';
import { TokenRepository } from '../../../repositories/TokenRepository';
import { getConfig } from '../../../config';
import Dialog from '../../shared/Dialog';
import Icon from '../../shared/Icon';
import { formatDays } from './formatDays';

const tokenRepo = new TokenRepository();

interface CreateTokenButtonAttrs {
  oncreated: (createdToken: string) => void;
}

interface CreateTokenButtonState {
  isOpen: boolean;
  name: string;
  nbf: string;
  exp: string;
  isSubmitting: boolean;
  error: string | null;
}

const close = (state: CreateTokenButtonState): void => {
  state.isOpen = false;
};

const open = (state: CreateTokenButtonState): void => {
  state.isOpen = true;
  state.name = '';
  state.nbf = '';
  state.exp = '';
  state.error = null;
};

const unixSeconds = (value: string): number | null =>
  value ? DateTime.fromISO(value).toSeconds() : null;

const CreateTokenButton: m.Component<
  CreateTokenButtonAttrs,
  CreateTokenButtonState
> = {
  oninit: ({ state }) => {
    state.isOpen = false;
    state.name = '';
    state.nbf = '';
    state.exp = '';
    state.isSubmitting = false;
    state.error = null;
  },
  view: ({ attrs, state }) => [
    m(
      'button',
      {
        class: 'tw:d-btn tw:d-btn-primary tw:gap-2',
        'data-testid': 'create-token-button',
        onclick: () => {
          open(state);
        },
      },
      [m(Icon, { icon: faPlus, class: 'tw:h-3.5 tw:w-3.5' }), 'Create Token']
    ),
    state.isOpen &&
      m(
        Dialog,
        {
          title: 'Create Token',
          pending: state.isSubmitting,
          onclose: () => {
            close(state);
          },
        },
        [
          m(
            'form',
            {
              class: 'tw:mt-4 tw:flex tw:flex-col tw:gap-4',
              onsubmit: async (event: SubmitEvent) => {
                event.preventDefault();
                const name = state.name.trim();
                if (!name) {
                  state.error = 'Name is required.';
                  return;
                }

                state.isSubmitting = true;
                state.error = null;

                try {
                  const token = new Token({
                    name,
                    nbf: unixSeconds(state.nbf),
                    exp: unixSeconds(state.exp),
                  });
                  const createdToken = await tokenRepo.createToken(token);
                  close(state);
                  attrs.oncreated(createdToken);
                } catch (error: unknown) {
                  state.error =
                    error instanceof Error
                      ? error.message
                      : 'Unable to create token.';
                } finally {
                  state.isSubmitting = false;
                }
              },
            },
            [
              m('div', { class: 'tw:d-fieldset tw:p-0' }, [
                m(
                  'label',
                  { class: 'tw:d-fieldset-legend', for: 'create-token-name' },
                  'Name'
                ),
                m('input', {
                  id: 'create-token-name',
                  'aria-describedby': 'create-token-name-hint',
                  autofocus: true,
                  class: 'tw:d-input tw:w-full',
                  type: 'text',
                  'data-testid': 'token-name-input',
                  required: true,
                  value: state.name,
                  oninput: (event: InputEvent) => {
                    state.name = (
                      event.currentTarget as HTMLInputElement
                    ).value;
                  },
                }),
                m(
                  'p',
                  {
                    id: 'create-token-name-hint',
                    class: 'tw:d-fieldset-label tw:text-base-content/70',
                  },
                  'Must be unique, including expired tokens.'
                ),
              ]),
              m('div', { class: 'tw:grid tw:gap-4 tw:sm:grid-cols-2' }, [
                m('div', { class: 'tw:d-fieldset tw:p-0' }, [
                  m(
                    'label',
                    { class: 'tw:d-fieldset-legend', for: 'create-token-nbf' },
                    'Not Before'
                  ),
                  m('input', {
                    id: 'create-token-nbf',
                    'aria-describedby': 'create-token-nbf-hint',
                    class: 'tw:d-input tw:w-full',
                    type: 'date',
                    'data-testid': 'token-nbf-input',
                    value: state.nbf,
                    oninput: (event: InputEvent) => {
                      state.nbf = (
                        event.currentTarget as HTMLInputElement
                      ).value;
                    },
                  }),
                  m(
                    'p',
                    {
                      id: 'create-token-nbf-hint',
                      class: 'tw:d-fieldset-label tw:text-base-content/70',
                    },
                    'Leave blank to start now.'
                  ),
                ]),
                m('div', { class: 'tw:d-fieldset tw:p-0' }, [
                  m(
                    'label',
                    { class: 'tw:d-fieldset-legend', for: 'create-token-exp' },
                    'Expiration'
                  ),
                  m('input', {
                    id: 'create-token-exp',
                    'aria-describedby': 'create-token-exp-hint',
                    class: 'tw:d-input tw:w-full',
                    type: 'date',
                    'data-testid': 'token-exp-input',
                    value: state.exp,
                    oninput: (event: InputEvent) => {
                      state.exp = (
                        event.currentTarget as HTMLInputElement
                      ).value;
                    },
                  }),
                  m(
                    'p',
                    {
                      id: 'create-token-exp-hint',
                      class: 'tw:d-fieldset-label tw:text-base-content/70',
                    },
                    `Leave blank to expire in ${formatDays(getConfig().tokenService.maxTokenLifetimeDays)}.`
                  ),
                ]),
              ]),
              state.error &&
                m(
                  'div',
                  {
                    class:
                      'tw:d-alert tw:d-alert-error tw:d-alert-soft tw:text-sm',
                    role: 'alert',
                  },
                  state.error
                ),
              m('div', { class: 'tw:d-modal-action tw:mt-2' }, [
                m(
                  'button',
                  {
                    class: 'tw:d-btn tw:d-btn-ghost tw:hover:bg-base-300',
                    type: 'button',
                    disabled: state.isSubmitting,
                    'data-close': true,
                  },
                  'Cancel'
                ),
                m(
                  'button',
                  {
                    class: 'tw:d-btn tw:d-btn-primary',
                    type: 'submit',
                    'data-testid': 'submit-create-token-button',
                    disabled: state.isSubmitting || !state.name.trim(),
                  },
                  state.isSubmitting ? 'Creating...' : 'Create'
                ),
              ]),
            ]
          ),
        ]
      ),
  ],
};

export default CreateTokenButton;
