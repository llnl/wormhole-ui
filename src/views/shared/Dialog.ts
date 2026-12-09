import m from 'mithril';
import { Component } from '../Component';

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

let dialogCount = 0;

const nextTitleId = (): string => {
  dialogCount += 1;
  return `dialog-title-${String(dialogCount)}`;
};

/**
 * A modal dialog. Buttons marked `data-close`, Escape and a click outside the
 * box all close it through the element, so the browser restores focus to
 * where it was, and then reach `onclose`.
 */
class Dialog extends Component<DialogAttrs> {
  private readonly titleId = nextTitleId();
  /** Set when this component closes the dialog, so any other close is undone. */
  private closing = false;
  /** Set once the user's close lands, until the next redraw settles it. */
  private closed = false;
  /** Whether the current click began outside the box, not just ended there. */
  private pressedOutside = false;
  private wasPending = false;

  private get pending(): boolean {
    return this.attrs.pending ?? false;
  }

  oncreate({ dom }: m.CVnodeDOM<DialogAttrs>): void {
    (dom as HTMLDialogElement).showModal();
  }

  onupdate({ dom }: m.CVnodeDOM<DialogAttrs>): void {
    const { pending } = this;
    if (this.closed) {
      // Settled here rather than in the close event, so a close that landed
      // just as a request started sees the request.
      this.closed = false;
      if (!pending) {
        this.attrs.onclose();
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
    } else if (!pending && this.wasPending) {
      (
        dom.querySelector<HTMLElement>('[autofocus]') ?? (lost ? box : null)
      )?.focus();
    }
    this.wasPending = pending;
  }

  private close(event: Event): void {
    if (!this.pending) {
      this.closing = true;
      (event.currentTarget as Element).closest('dialog')?.close();
    }
  }

  private readonly handleCancel = (event: Event): void => {
    if (this.pending) {
      event.preventDefault();
    } else {
      this.closing = true;
    }
  };

  // Browsers let a repeated Escape close it even while pending.
  private readonly handleClose = (event: Event): void => {
    const dialog = event.currentTarget as HTMLDialogElement;
    const { closing } = this;
    this.closing = false;
    if (closing) {
      this.closed = true;
    } else if (dialog.isConnected) {
      dialog.showModal();
    }
  };

  protected render(): m.Children {
    const { attrs, children } = this;
    return m(
      'dialog',
      {
        class: 'tw:d-modal',
        'aria-labelledby': this.titleId,
        'aria-describedby': attrs.describedBy,
        // The dialog element fills the viewport, so a click that reaches it
        // rather than the box landed outside. A drag between the box and the
        // outside also reaches it, and must not count.
        onpointerdown: (event: PointerEvent) => {
          this.pressedOutside = event.target === event.currentTarget;
        },
        onpointerup: (event: PointerEvent) => {
          this.pressedOutside &&= event.target === event.currentTarget;
        },
        onclick: (event: MouseEvent) => {
          if (event.target === event.currentTarget && this.pressedOutside) {
            this.close(event);
          }
        },
        oncancel: this.handleCancel,
        onclose: this.handleClose,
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
                this.close(event);
              }
            },
          },
          [
            m(
              'h2',
              { id: this.titleId, class: 'tw:text-lg tw:font-semibold' },
              attrs.title
            ),
            children,
          ]
        ),
      ]
    );
  }
}

export default Dialog;
