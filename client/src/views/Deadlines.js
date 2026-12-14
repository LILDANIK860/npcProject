import React, { useEffect, useMemo, useState } from "react";
import { Alert, Badge, Button, Card, Col, Container, Form, Row, Spinner, Table } from "react-bootstrap";

import { tasksApi } from "api/tasks";
import { formatDateOnly, deadlineLabel, daysUntil } from "utils/format";

const FILTERS = [
  { key: "all", label: "Все задачи" },
  { key: "soon", label: "Ближайшие 30 дней" },
  { key: "overdue", label: "Просроченные" }
];

function Deadlines() {
  const [tasks, setTasks] = React.useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    tasksApi
      .list({ limit: 100, offset: 0, sort: "submission_date", dir: "asc" })
      .then((response) => {
        if (!cancelled) setTasks(response.data);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks.filter((task) => {
      if (query) {
        const haystack = `${task.name} ${task.description} ${task.project_name}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      const days = daysUntil(task.submission_date);
      if (activeFilter === "soon") return days !== null && days >= 0 && days <= 30;
      if (activeFilter === "overdue") return days !== null && days < 0;
      return true;
    });
  }, [tasks, search, activeFilter]);

  const overdueCount = tasks.filter((t) => daysUntil(t.submission_date) < 0).length;
  const soonCount = tasks.filter((t) => {
    const d = daysUntil(t.submission_date);
    return d !== null && d >= 0 && d <= 30;
  }).length;

  const toneFor = (value) => {
    const days = daysUntil(value);
    if (days !== null && days < 0) return "danger";
    if (days !== null && days <= 7) return "warning";
    if (days !== null && days <= 30) return "info";
    return "success";
  };

  return (
    <Container fluid>
      <Row>
        <Col lg="4" sm="6">
          <Card className="mini-stat">
            <Card.Body>
              <p className="card-category">Ближайший срок</p>
              <h4>{tasks.length ? formatDateOnly(tasks[0].submission_date) : "—"}</h4>
              <p className="text-muted mb-0">
                {tasks.length ? tasks[0].name : "Задач пока нет"}
              </p>
            </Card.Body>
          </Card>
        </Col>
        <Col lg="4" sm="6">
          <Card className="mini-stat">
            <Card.Body>
              <p className="card-category">В ближайшие 30 дней</p>
              <h4>{soonCount}</h4>
              <p className="text-muted mb-0">задач требуют внимания</p>
            </Card.Body>
          </Card>
        </Col>
        <Col lg="4" sm="12">
          <Card className="mini-stat">
            <Card.Body>
              <p className="card-category">Просрочено</p>
              <h4 className={overdueCount > 0 ? "text-danger" : ""}>{overdueCount}</h4>
              <p className="text-muted mb-0">задач с истёкшим сроком</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="strpied-tabled-with-hover">
        <Card.Header>
          <div className="d-flex flex-wrap justify-content-between align-items-center">
            <div>
              <Card.Title as="h4">Календарь сроков</Card.Title>
              <p className="card-category">Задачи всех проектов, отсортированные по дате сдачи</p>
            </div>
            <div className="table-toolbar-search mt-2 mt-md-0">
              <i className="fas fa-search" />
              <Form.Control
                size="sm"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Поиск задач и проектов"
                aria-label="Поиск по срокам"
              />
            </div>
          </div>
          <div className="filter-pills mt-3">
            {FILTERS.map((item) => (
              <Button
                key={item.key}
                size="sm"
                variant={activeFilter === item.key ? "primary" : "default"}
                className={activeFilter === item.key ? "btn-fill" : "btn-simple"}
                onClick={() => setActiveFilter(item.key)}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </Card.Header>
        <Card.Body className="table-full-width table-responsive px-0">
          {error && (
            <Alert variant="danger" className="mx-3">
              {error}
            </Alert>
          )}
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" />
            </div>
          ) : (
            <Table className="table-hover table-striped deadline-table">
              <thead>
                <tr>
                  <th className="border-0">Проект</th>
                  <th className="border-0">Задача</th>
                  <th className="border-0">Срок сдачи</th>
                  <th className="border-0">Осталось</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((task) => (
                  <tr key={task.id}>
                    <td className="project-cell">{task.project_name}</td>
                    <td>
                      <span className="cell-strong">{task.name}</span>
                      <span className="cell-description">{task.description}</span>
                    </td>
                    <td>{formatDateOnly(task.submission_date)}</td>
                    <td>
                      <Badge pill variant={toneFor(task.submission_date)}>
                        {deadlineLabel(task.submission_date)}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan="4" className="text-center text-muted py-4">
                      Задачи по выбранному фильтру не найдены
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}

export default Deadlines;
