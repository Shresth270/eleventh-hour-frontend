import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

// A panel that slides in over the page: from the right on wide screens, from the bottom on phones.
// It is a real <dialog>, so the browser itself keeps the keyboard inside, closes it with Escape,
// and puts the focus back where it was. The sliding is done in index.css (.sheet).
//   open        true or false
//   onClose()   called when it should close
//   title       shown at the top, and read by screen readers
//   side        something next to the title (for example a "Start over" button)
//   full        true = fills the whole screen on phones (used for the chat)
//   footer      stays at the bottom while the rest scrolls
// To put the cursor somewhere when it opens, give that element data-focus="true".

var CLOSE_MS = 280;

export default function Sheet(props) {
  var dialogRef = useRef(null);
  var open = props.open;

  // The content stays a moment longer than "open", so the panel is not empty while it slides away
  var visibleState = useState(false);
  var visible = visibleState[0];
  var setVisible = visibleState[1];
  var contentRef = useRef(null);
  if (open) {
    contentRef.current = { title: props.title, side: props.side, children: props.children, footer: props.footer };
  }

  useEffect(
    function () {
      var dialog = dialogRef.current;
      if (open) {
        setVisible(true);
        if (!dialog.open) {
          dialog.showModal();
          var first = dialog.querySelector("[data-focus]");
          if (first) {
            first.focus({ preventScroll: true });
          }
        }
        return undefined;
      }
      if (dialog.open) {
        dialog.close();
      }
      var timer = setTimeout(function () {
        setVisible(false);
      }, CLOSE_MS);
      return function () {
        clearTimeout(timer);
      };
    },
    [open]
  );

  // When a phone's keyboard opens, less of the page is visible. The panel follows, so its bottom stays in view.
  useEffect(
    function () {
      var viewport = window.visualViewport;
      if (!open || !props.full || !viewport) {
        return undefined;
      }
      function fit() {
        dialogRef.current.style.setProperty("--sheet-height", viewport.height + "px");
        dialogRef.current.style.setProperty("--sheet-top", viewport.offsetTop + "px");
      }
      fit();
      viewport.addEventListener("resize", fit);
      viewport.addEventListener("scroll", fit);
      return function () {
        viewport.removeEventListener("resize", fit);
        viewport.removeEventListener("scroll", fit);
      };
    },
    [open, props.full]
  );

  // A press on the dark area around the panel closes it
  function handlePress(event) {
    if (event.target === dialogRef.current) {
      props.onClose();
    }
  }

  // Escape: tell the parent, and let it close the panel
  function handleCancel(event) {
    event.preventDefault();
    props.onClose();
  }

  var className = "sheet";
  if (props.full) {
    className = "sheet sheet-full";
  }

  var inside = null;
  if (contentRef.current && (open || visible)) {
    var content = contentRef.current;
    var footer = null;
    if (content.footer) {
      footer = <div className="shrink-0 border-t border-line px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{content.footer}</div>;
    }
    inside = (
      <div className="flex h-full max-h-[inherit] flex-col">
        <div className="flex h-16 shrink-0 items-center gap-2 border-b border-line pr-3 pl-5">
          <h2 className="min-w-0 truncate font-display text-lg font-semibold">{content.title}</h2>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            {content.side}
            <button
              type="button"
              onClick={props.onClose}
              aria-label="Close"
              className="grid size-10 cursor-pointer place-items-center rounded-xl text-muted transition-colors hover:bg-panel-hi hover:text-text"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="min-h-0 grow overflow-y-auto overscroll-contain px-5 py-5">{content.children}</div>
        {footer}
      </div>
    );
  }

  return (
    <dialog
      ref={dialogRef}
      className={className}
      aria-label={props.title}
      onMouseDown={handlePress}
      onCancel={handleCancel}
      onClose={props.onClose}
    >
      {inside}
    </dialog>
  );
}
