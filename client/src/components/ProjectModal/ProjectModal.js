import React from "react";
import { Alert, Button, Form, Modal } from "react-bootstrap";

import ModalCloseButton from "components/ModalCloseButton/ModalCloseButton";

const blankForm = () => ({
  name: "",
  description: "",
  members_count: "1"
});

function validate(form) {
  const errors = {};
  const name = form.name.trim();
  const description = form.description.trim();
  const membersCount = Number(form.members_count);

  if (!name) errors.name = "Укажите название проекта";
  else if (name.length > 100) errors.name = "Не более 100 символов";

  if (!description) errors.description = "Укажите описание проекта";
  else if (description.length > 600) errors.description = "Не более 600 символов";

  if (!Number.isInteger(membersCount) || membersCount < 1 || membersCount > 10000) {
    errors.members_count = "Целое число от 1 до 10 000";
  }

  return errors;
}

function ProjectModal({ show, project, onClose, onSubmit }) {
  const isEdit = !!project;
  const [form, setForm] = React.useState(blankForm);
  const [errors, setErrors] = React.useState({});
  const [serverError, setServerError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (!show) return;
    setForm(
      project
        ? {
            name: project.name || "",
            description: project.description || "",
            members_count: String(project.members_count ?? 1)
          }
        : blankForm()
    );
    setErrors({});
    setServerError("");
    setBusy(false);
  }, [show, project]);

  const setField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const clientErrors = validate(form);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      members_count: Number(form.members_count)
    };

    setBusy(true);
    setServerError("");
    try {
      await onSubmit(payload);
      onClose();
    } catch (error) {
      if (error.details && typeof error.details === "object") setErrors(error.details);
      setServerError(error.message || "Не удалось сохранить проект");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      show={show}
      onHide={busy ? undefined : onClose}
      centered
      size="lg"
      backdrop={busy ? "static" : true}
    >
      <Form onSubmit={handleSubmit} noValidate>
        <Modal.Header>
          <Modal.Title as="h5">{isEdit ? "Изменить проект" : "Новый проект"}</Modal.Title>
          <ModalCloseButton onClick={onClose} disabled={busy} />
        </Modal.Header>
        <Modal.Body>
          {serverError && <Alert variant="danger">{serverError}</Alert>}

          <Form.Group controlId="project-name">
            <Form.Label>
              Название <span className="required-mark">*</span>
            </Form.Label>
            <Form.Control
              value={form.name}
              onChange={setField("name")}
              maxLength={100}
              isInvalid={Boolean(errors.name)}
              placeholder="Например, Портал заявок"
              autoFocus
            />
            <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="project-description">
            <Form.Label>
              Описание <span className="required-mark">*</span>
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              className="description-textarea"
              value={form.description}
              onChange={setField("description")}
              maxLength={600}
              isInvalid={Boolean(errors.description)}
              placeholder="Кратко опишите цель и рамки проекта"
            />
            <Form.Control.Feedback type="invalid">{errors.description}</Form.Control.Feedback>
            <Form.Text className="text-muted">{form.description.length} / 600</Form.Text>
          </Form.Group>

          <Form.Group controlId="project-members">
            <Form.Label>
              Участники <span className="required-mark">*</span>
            </Form.Label>
            <Form.Control
              type="number"
              min="1"
              max="10000"
              step="1"
              value={form.members_count}
              onChange={setField("members_count")}
              isInvalid={Boolean(errors.members_count)}
            />
            <Form.Control.Feedback type="invalid">{errors.members_count}</Form.Control.Feedback>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" className="btn-simple" onClick={onClose} disabled={busy}>
            Отмена
          </Button>
          <Button variant="primary" className="btn-fill" type="submit" disabled={busy}>
            {busy ? "Сохранение..." : isEdit ? "Сохранить изменения" : "Создать проект"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default ProjectModal;
