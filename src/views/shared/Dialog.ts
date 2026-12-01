import m from 'mithril';

interface DialogAttrs {
  title: string;
  /** The id of content that describes the dialog, read out with its title. */
  describedBy?: string;
  /** Room for lists; the default width fits a form. */
  wide?: boolean;
  /** Keeps the dialog open, and focus inside it, while a request runs. */
  pending?: boolean;
  /**
   * Called, during a redraw, when the user closes the dialog. The caller
   * stops rendering it.
   */
  onclose: () => void;
}

interface DialogState {
  titleId: string;
  /** Set when this component closes the dialog, so any other close is undone. */
  closing: boolean;
  /** Set once the user's close lands, until the next redraw settles it. */
  closed: boolean;
  wasPending: boolean;
}

let dialogCount = 0;

/**
 * A modal dialog. Buttons marked `data-close`, Escape and the backdrop all
 * close it through the element, so the browser restores focus to where it
 * was, and then reach `onclose`.
 */
const Dialog: m.Component<DialogAttrs, DialogState> = {
  oninit: ({ state }) => {
    dialogCount += 1;
    state.titleId = `dialog-title-${String(dialogCount)}`;
    state.closing = false;
    state.closed = false;
    state.wasPending = false;
  },
  oncreate: ({ dom }) => {
    (dom as HTMLDialogElement).showModal();
  },
  onupdate: ({ attrs, dom, state }) => {
    const pending = attrs.pending ?? false;
    if (state.closed) {
      // Settled here rather than in the close event, so a close that landed
      // just as a request started sees the request.
      state.closed = false;
      if (!pending) {
        attrs.onclose();
        m.redraw();
        return;
      }
      (dom as HTMLDialogElement).showModal();
    }
    const active = document.activeElement;
    // A button disabled while pending keeps focus until a moment after this
    // runs, so it counts as lost already.
    const lost = !dom.contains(active) || active?.matches(':disabled') === true;
    const box = dom.querySelector<HTMLElement>('[tabindex="-1"]');
    if (pending && lost) {
      box?.focus();
    } else if (!pending && state.wasPending) {
      (
        dom.querySelector<HTMLElement>('[autofocus]') ?? (lost ? box : null)
      )?.focus();
    }
    state.wasPending = pending;
  },
  view: ({ attrs, state, children }) => {
    const pending = attrs.pending ?? false;
    const close = (event: Event): void => {
      if (!pending) {
        state.closing = true;
        (event.currentTarget as Element).closest('dialog')?.close();
      }
    };
    return m(
      'dialog',
      {
        class: 'tw:d-modal',
        'aria-labelledby': state.titleId,
        'aria-describedby': attrs.describedBy,
        oncancel: (event: Event) => {
          if (pending) {
            event.preventDefault();
          } else {
            state.closing = true;
          }
        },
        // Browsers let a repeated Escape close it even while pending.
        onclose: (event: Event) => {
          const dialog = event.currentTarget as HTMLDialogElement;
          const { closing } = state;
          state.closing = false;
          if (closing) {
            state.closed = true;
          } else if (dialog.isConnected) {
            dialog.showModal();
          }
        },
      },
      [
        m(
          'div',
          {
            // Focusable while pending, without the viewport-sized focus ring a
            // focused dialog gets.
            class: `tw:d-modal-box tw:outline-none ${attrs.wide ? 'tw:max-w-2xl' : ''}`,
            tabindex: -1,
            onclick: (event: MouseEvent) => {
              if ((event.target as Element).closest('[data-close]')) {
                close(event);
              }
            },
          },
          [
            m(
              'h2',
              { id: state.titleId, class: 'tw:text-lg tw:font-semibold' },
              attrs.title
            ),
            children,
          ]
        ),
        m('div', { class: 'tw:d-modal-backdrop', onclick: close }),
      ]
    );
  },
};

export default Dialog;
