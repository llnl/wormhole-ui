import m from 'mithril';
import {
  faCheck,
  faCircleCheck,
  faCopy,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import Icon from '../../shared/Icon';

export interface CreatedTokenAlertAttrs {
  token: string;
  ondismiss: () => void;
}

interface CreatedTokenAlertState {
  copied: boolean;
  copyTimeout: number | null;
}

const CreatedTokenAlert: m.Component<
  CreatedTokenAlertAttrs,
  CreatedTokenAlertState
> = {
  oninit: ({ state }) => {
    state.copied = false;
    state.copyTimeout = null;
  },
  onremove: ({ state }) => {
    if (state.copyTimeout !== null) {
      window.clearTimeout(state.copyTimeout);
    }
  },
  view: ({ attrs, state }) => {
    const copyToken = async () => {
      try {
        await navigator.clipboard.writeText(attrs.token);
        state.copied = true;
        if (state.copyTimeout !== null) {
          window.clearTimeout(state.copyTimeout);
        }
        state.copyTimeout = window.setTimeout(() => {
          state.copied = false;
          m.redraw();
        }, 2000);
        m.redraw();
      } catch {
        // Clipboard write failed or not supported in environment
      }
    };

    return m(
      'div',
      {
        class:
          'tw:mb-8 tw:flex tw:flex-col tw:gap-3 tw:rounded-box tw:border tw:border-success/40 tw:bg-success/10 tw:p-4',
        'data-testid': 'created-token-alert',
      },
      [
        m('div', { class: 'tw:flex tw:items-start tw:gap-3' }, [
          m(Icon, {
            icon: faCircleCheck,
            class: 'tw:mt-0.5 tw:h-5 tw:w-5 tw:shrink-0 tw:text-success',
          }),
          m('div', { class: 'tw:flex-1', role: 'alert' }, [
            m('p', { class: 'tw:font-semibold' }, 'Token created'),
            m(
              'p',
              { class: 'tw:text-sm tw:text-base-content/70' },
              "Copy it now. You won't be able to see it again."
            ),
          ]),
          m(
            'button',
            {
              class:
                'tw:d-btn tw:d-btn-ghost tw:d-btn-sm tw:d-btn-square tw:hover:bg-base-300',
              'aria-label': 'Dismiss',
              onclick: () => {
                attrs.ondismiss();
              },
            },
            m(Icon, { icon: faXmark, class: 'tw:h-4 tw:w-4' })
          ),
        ]),
        m(
          'div',
          {
            class:
              'tw:flex tw:items-center tw:gap-3 tw:rounded-field tw:border tw:border-base-300 tw:bg-base-100 tw:py-2 tw:pr-2 tw:pl-3',
          },
          [
            m(
              'code',
              {
                class:
                  'tw:flex-1 tw:font-mono tw:text-sm tw:break-all tw:select-all',
              },
              attrs.token
            ),
            m(
              'button',
              {
                class:
                  'tw:d-btn tw:d-btn-sm tw:shrink-0 tw:gap-1.5 tw:hover:bg-base-300',
                onclick: () => {
                  void copyToken();
                },
              },
              [
                m(Icon, {
                  icon: state.copied ? faCheck : faCopy,
                  class: state.copied
                    ? 'tw:h-3.5 tw:w-3.5 tw:text-success'
                    : 'tw:h-3.5 tw:w-3.5',
                }),
                state.copied ? 'Copied' : 'Copy',
              ]
            ),
          ]
        ),
      ]
    );
  },
};

export default CreatedTokenAlert;
