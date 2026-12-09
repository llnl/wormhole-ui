import m from 'mithril';
import { DateTime } from 'luxon';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { Token } from '../../../models/Token';
import { TokenRepository } from '../../../repositories/TokenRepository';
import { getConfig } from '../../../config';
import { Component } from '../../Component';
import Dialog from '../../shared/Dialog';
import Icon from '../../shared/Icon';
import { formatDays } from './formatDays';

const tokenRepo = new TokenRepository();

interface CreateTokenButtonAttrs {
  oncreated: (createdToken: string) => void;
}

const unixSeconds = (value: string): number | null =>
  value ? DateTime.fromISO(value).toSeconds() : null;

class CreateTokenButton extends Component<CreateTokenButtonAttrs> {
  private isOpen = false;
  private name = '';
  private nbf = '';
  private exp = '';
  private isSubmitting = false;
  private error: string | null = null;

  private open(): void {
    this.isOpen = true;
    this.name = '';
    this.nbf = '';
    this.exp = '';
    this.error = null;
  }

  private close(): void {
    this.isOpen = false;
  }

  private async submit(): Promise<void> {
    const name = this.name.trim();
    if (!name) {
      this.error = 'Name is required.';
      return;
    }

    this.isSubmitting = true;
    this.error = null;

    try {
      const token = new Token({
        name,
        nbf: unixSeconds(this.nbf),
        exp: unixSeconds(this.exp),
      });
      const createdToken = await tokenRepo.createToken(token);
      this.close();
      this.attrs.oncreated(createdToken);
    } catch (error: unknown) {
      this.error =
        error instanceof Error ? error.message : 'Unable to create token.';
    } finally {
      this.isSubmitting = false;
    }
  }

  protected render(): m.Children {
    return [
      m(
        'button',
        {
          class: 'tw:d-btn tw:d-btn-primary tw:gap-2',
          'data-testid': 'create-token-button',
          onclick: () => {
            this.open();
          },
        },
        [m(Icon, { icon: faPlus, class: 'tw:h-3.5 tw:w-3.5' }), 'Create Token']
      ),
      this.isOpen &&
        m(
          Dialog,
          {
            title: 'Create Token',
            pending: this.isSubmitting,
            onclose: () => {
              this.close();
            },
          },
          [
            m(
              'form',
              {
                class: 'tw:mt-4 tw:flex tw:flex-col tw:gap-4',
                onsubmit: (event: SubmitEvent) => {
                  event.preventDefault();
                  return this.submit();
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
                    value: this.name,
                    oninput: (event: InputEvent) => {
                      this.name = (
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
                      {
                        class: 'tw:d-fieldset-legend',
                        for: 'create-token-nbf',
                      },
                      'Not Before'
                    ),
                    m('input', {
                      id: 'create-token-nbf',
                      'aria-describedby': 'create-token-nbf-hint',
                      class: 'tw:d-input tw:w-full',
                      type: 'date',
                      'data-testid': 'token-nbf-input',
                      value: this.nbf,
                      oninput: (event: InputEvent) => {
                        this.nbf = (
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
                      {
                        class: 'tw:d-fieldset-legend',
                        for: 'create-token-exp',
                      },
                      'Expiration'
                    ),
                    m('input', {
                      id: 'create-token-exp',
                      'aria-describedby': 'create-token-exp-hint',
                      class: 'tw:d-input tw:w-full',
                      type: 'date',
                      'data-testid': 'token-exp-input',
                      value: this.exp,
                      oninput: (event: InputEvent) => {
                        this.exp = (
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
                this.error &&
                  m(
                    'div',
                    {
                      class:
                        'tw:d-alert tw:d-alert-error tw:d-alert-soft tw:text-sm',
                      role: 'alert',
                    },
                    this.error
                  ),
                m('div', { class: 'tw:d-modal-action tw:mt-2' }, [
                  m(
                    'button',
                    {
                      class: 'tw:d-btn tw:d-btn-ghost tw:hover:bg-base-300',
                      type: 'button',
                      disabled: this.isSubmitting,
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
                      disabled: this.isSubmitting || !this.name.trim(),
                    },
                    this.isSubmitting ? 'Creating...' : 'Create'
                  ),
                ]),
              ]
            ),
          ]
        ),
    ];
  }
}

export default CreateTokenButton;
