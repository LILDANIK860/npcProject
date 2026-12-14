import React from "react";
import { Alert, Button, Col, Form, Modal, Row } from "react-bootstrap";

import ModalCloseButton from "components/ModalCloseButton/ModalCloseButton";
import { addDaysIso, formatDateOnly, todayIso } from "utils/format";

function buildEmptyForm(projectId) {
  return {
    name: "",
    description: "",
    submission_date: addDaysIso(14),
    project_id: projectId ? String(projectId) : ""
  };
}

function validate(form, isEdit) {
  const errors = {};
  const name = form.name.trim();
  const description = form.description.trim();
  const projectId = Number(form.project_id);

  if (!name) errors.name = "Укажите название задачи";
  else if (name.length > 100) errors.name = "Не более 100 символов";

  if (!description) errors.description = "Укажите описание задачи";
  else if (description.length > 600) errors.description = "Не более 600 символов";

  if (!form.submission_date || !/^\d{4}-\d{2}-\d{2}$/.test(form.submission_date)) {
    errors.submission_date = "Укажите дату в формате ГГГГ-ММ-ДД";
  } else if (!isEdit && form.submission_date < todayIso()) {
    errors.submission_date = "Дата сдачи не может быть раньше сегодняшней";
  }

  if (!Number.isInteger(projectId) || projectId < 1) {
    errors.project_id = "Выберите проект";
  }

  return errors;
}

function TaskModal({ show, task, projects, defaultProjectId, onClose, onSubmit }) {
  const isEdit = Boolean(task);
  const [form, setForm] = React.useState(() => buildEmptyForm(defaultProjectId));
  const [errors, setErrors] = React.useState({});
  const [serverError, setServerError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (!show) return;
    const fallbackProject = defaultProjectId || (projects[0] ? projects[0].id : "");
    setForm(
      task
        ? {
            name: task.name || "",
            description: task.description || "",
            submission_date: task.submission_date || addDaysIso(14),
            project_id: String(task.project_id ?? "")
          }
        : buildEmptyForm(fallbackProject)
    );
    setErrors({});
    setServerError("");
    setBusy(false);
  }, [show, task, defaultProjectId, projects]);

  const setField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const clientErrors = validate(form, isEdit);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      submission_date: form.submission_date,
      project_id: Number(form.project_id)
    };

    setBusy(true);
    setServerError("");
    try {
      await onSubmit(payload);
      onClose();
    } catch (error) {
      if (error.details && typeof error.details === "object") setErrors(error.details);
      setServerError(error.message || "Не удалось сохранить задачу");
    } finally {
      setBusy(false);
    }
  };

  const selectedProject = projects.find((item) => String(item.id) === form.project_id);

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
          <Modal.Title as="h5">{isEdit ? "Изменить задачу" : "Новая задача"}</Modal.Title>
          <ModalCloseButton onClick={onClose} disabled={busy} />
        </Modal.Header>
        <Modal.Body>
          {serverError && <Alert variant="danger">{serverError}</Alert>}
          {projects.length === 0 && (
            <Alert variant="warning">Сначала создайте хотя бы один проект.</Alert>
          )}

          <Form.Group controlId="task-name">
            <Form.Label>
              Название <span className="required-mark">*</span>
            </Form.Label>
            <Form.Control
              value={form.name}
              onChange={setField("name")}
              maxLength={100}
              isInvalid={Boolean(errors.name)}
              placeholder="Например, Подготовить прототип интерфейса"
              autoFocus
            />
            <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="task-description">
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
              placeholder="Что нужно сделать и какой результат ожидается"
            />
            <Form.Control.Feedback type="invalid">{errors.description}</Form.Control.Feedback>
            <Form.Text className="text-muted">{form.description.length} / 600</Form.Text>
          </Form.Group>

          <Row>
            <Col md="6">
              <Form.Group controlId="task-project">
                <Form.Label>
                  Проект <span className="required-mark">*</span>
                </Form.Label>
                <Form.Control
                  as="select"
                  value={form.project_id}
                  onChange={setField("project_id")}
                  isInvalid={Boolean(errors.project_id)}
                  disabled={projects.length === 0}
                >
                  <option value="">— выберите проект —</option>
                  {projects.map((item) => (
                    <option value={item.id} key={item.id}>
                      {item.name}
                    </option>
                  ))}
                </Form.Control>
                <Form.Control.Feedback type="invalid">{errors.project_id}</Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md="6">
              <Form.Group controlId="task-submission-date">
                <Form.Label>
                  Дата сдачи <span className="required-mark">*</span>
                </Form.Label>
                <Form.Control
                  type="date"
                  value={form.submission_date}
                  onChange={setField("submission_date")}
                  isInvalid={Boolean(errors.submission_date)}
                />
                <Form.Control.Feedback type="invalid">{errors.submission_date}</Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          {selectedProject && (
            <p className="text-muted small mb-0">
              Задача будет добавлена в проект «{selectedProject.name}».
              {task?.create_date && (
                <> Дата создания: {formatDateOnly(task.create_date)}.</>
              )}
            </p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" className="btn-simple" onClick={onClose} disabled={busy}>
            Отмена
          </Button>
          <Button
            variant="primary"
            className="btn-fill"
            type="submit"
            disabled={busy || projects.length === 0}
          >
            {busy ? "Сохранение..." : isEdit ? "Сохранить изменения" : "Создать задачу"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default TaskModal;
