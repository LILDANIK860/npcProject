import React from "react";
import { Button, Modal } from "react-bootstrap";

import ModalCloseButton from "components/ModalCloseButton/ModalCloseButton";

function ConfirmModal({
  show,
  title = "Подтвердите действие",
  message,
  confirmLabel = "Удалить",
  busy = false,
  onConfirm,
  onCancel
}) {
  return (
    <Modal
      show={show}
      onHide={busy ? undefined : onCancel}
      centered
      backdrop={busy ? "static" : true}
    >
      <Modal.Header>
        <Modal.Title as="h5">{title}</Modal.Title>
        <ModalCloseButton onClick={onCancel} disabled={busy} />
      </Modal.Header>
      <Modal.Body>{message}</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" className="btn-simple" onClick={onCancel} disabled={busy}>
          Отмена
        </Button>
        <Button variant="danger" className="btn-fill" onClick={onConfirm} disabled={busy}>
          {busy ? "Удаление..." : confirmLabel}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default ConfirmModal;
