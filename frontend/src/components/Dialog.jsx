import { useEffect, useId, useRef } from 'react';

// A modal window. Render it to open it and remove it to close it.
// The browser's <dialog> keeps keyboard focus inside and closes on Escape.
const Dialog = ({ title, onClose, children }) => {
  const titleId = useId();
  const dialogRef = useRef(null);
  const openedFromRef = useRef(null);

  useEffect(() => {
    openedFromRef.current ??= document.activeElement;
    if (!dialogRef.current.open) {
      dialogRef.current.showModal();
    }
    // Give focus back to the button that opened the dialog.
    return () => openedFromRef.current?.focus();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="dialog m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-page p-6 text-ink shadow-2xl sm:p-8"
    >
      <h2 id={titleId} className="text-2xl font-bold">
        {title}
      </h2>
      {children}
    </dialog>
  );
};

export default Dialog;
