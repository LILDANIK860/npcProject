import React from "react";

function ModalCloseButton({ onClick, disabled }) {
  return (
    <button
      type="button"
      className="modal-close"
      aria-label="Закрыть"
      onClick={onClick}
      disabled={disabled}
    >
      <i className="nc-icon nc-simple-remove" aria-hidden="true" />
    </button>
  );
}

export default ModalCloseButton;
