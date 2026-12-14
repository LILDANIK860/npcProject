import React from "react";
import { Alert, Card, Col, Container, Row } from "react-bootstrap";

import StatsCards from "components/StatsCards/StatsCards";
import ProjectsGrid from "components/ProjectsGrid/ProjectsGrid";
import TasksGrid from "components/TasksGrid/TasksGrid";
import ProjectModal from "components/ProjectModal/ProjectModal";
import TaskModal from "components/TaskModal/TaskModal";
import ConfirmModal from "components/ConfirmModal/ConfirmModal";

import { projectsApi } from "api/projects";
import { tasksApi } from "api/tasks";
import { statsApi } from "api/stats";
import { formatNumber } from "utils/format";

const EMPTY_STATS = {
  projects_count: 0,
  tasks_count: 0,
  members_total: 0,
  tasks_soon: 0,
  next_deadline: null
};

function Dashboard() {
  const [stats, setStats] = React.useState(EMPTY_STATS);
  const [statsLoading, setStatsLoading] = React.useState(true);
  const [projectOptions, setProjectOptions] = React.useState([]);

  const [selectedProject, setSelectedProject] = React.useState(null);
  const [selectedTask, setSelectedTask] = React.useState(null);
  const [tasks, setTasks] = React.useState([]);
  const [tasksLoading, setTasksLoading] = React.useState(true);
  const [tasksReloadKey, setTasksReloadKey] = React.useState(0);
  const [projectsReloadKey, setProjectsReloadKey] = React.useState(0);

  const [projectModal, setProjectModal] = React.useState({ show: false, project: null });
  const [taskModal, setTaskModal] = React.useState({ show: false, task: null });
  const [confirm, setConfirm] = React.useState(null);
  const [deleteBusy, setDeleteBusy] = React.useState(false);
  const [flash, setFlash] = React.useState(null);

  const notifyError = React.useCallback((message) => {
    setFlash({ variant: "danger", message });
  }, []);

  const loadStats = React.useCallback(async () => {
    setStatsLoading(true);
    try {
      const response = await statsApi.summary();
      setStats(response.data);
    } catch (error) {
      notifyError(error.message);
    } finally {
      setStatsLoading(false);
    }
  }, [notifyError]);

  const loadProjectOptions = React.useCallback(async () => {
    try {
      const response = await projectsApi.options();
      setProjectOptions(response.data);
    } catch (error) {
      notifyError(error.message);
    }
  }, [notifyError]);

  React.useEffect(() => {
    loadStats();
    loadProjectOptions();
  }, [loadStats, loadProjectOptions]);

  React.useEffect(() => {
    if (!flash) return undefined;
    const timer = setTimeout(() => setFlash(null), 5000);
    return () => clearTimeout(timer);
  }, [flash]);

  React.useEffect(() => {
    let cancelled = false;
    const projectId = selectedProject ? selectedProject.id : undefined;

    setTasksLoading(true);
    tasksApi
      .list({ projectId, limit: 100, offset: 0, sort: "submission_date", dir: "asc" })
      .then((response) => {
        if (cancelled) return;
        setTasks(response.data);
        setSelectedTask((current) =>
          current && response.data.some((task) => task.id === current.id) ? current : null
        );
      })
      .catch((error) => {
        if (cancelled) return;
        notifyError(error.message);
        setTasks([]);
      })
      .finally(() => {
        if (!cancelled) setTasksLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedProject, tasksReloadKey, notifyError]);

  const handleProjectSubmit = async (payload) => {
    const isEdit = Boolean(projectModal.project);
    const response = isEdit
      ? await projectsApi.update(projectModal.project.id, payload)
      : await projectsApi.create(payload);

    setSelectedProject(response.data);
    setSelectedTask(null);
    setProjectsReloadKey((key) => key + 1);
    setFlash({
      variant: "success",
      message: isEdit ? "Проект обновлён" : "Проект создан"
    });
    await Promise.all([loadStats(), loadProjectOptions()]);
  };

  const handleTaskSubmit = async (payload) => {
    const isEdit = Boolean(taskModal.task);
    const response = isEdit
      ? await tasksApi.update(taskModal.task.id, payload)
      : await tasksApi.create(payload);

    setSelectedTask(response.data);
    setTasksReloadKey((key) => key + 1);
    setFlash({
      variant: "success",
      message: isEdit ? "Задача обновлена" : "Задача создана"
    });
    await loadStats();
  };

  const confirmDelete = async () => {
    if (!confirm) return;

    setDeleteBusy(true);
    try {
      if (confirm.type === "project") {
        await projectsApi.remove(confirm.item.id);
        if (selectedProject && selectedProject.id === confirm.item.id) {
          setSelectedProject(null);
        }
        setProjectsReloadKey((key) => key + 1);
        await Promise.all([loadStats(), loadProjectOptions()]);
        setFlash({ variant: "success", message: "Проект удалён вместе со своими задачами" });
      } else {
        await tasksApi.remove(confirm.item.id);
        if (selectedTask && selectedTask.id === confirm.item.id) {
          setSelectedTask(null);
        }
        setTasksReloadKey((key) => key + 1);
        await loadStats();
        setFlash({ variant: "success", message: "Задача удалена" });
      }
      setConfirm(null);
    } catch (error) {
      notifyError(error.message);
      setConfirm(null);
    } finally {
      setDeleteBusy(false);
    }
  };

  const openNewTask = () => {
    if (projectOptions.length === 0) {
      setFlash({ variant: "warning", message: "Сначала создайте хотя бы один проект" });
      return;
    }
    setTaskModal({ show: true, task: null });
  };

  return (
    <Container fluid>
      {flash && (
        <Alert variant={flash.variant} dismissible onClose={() => setFlash(null)}>
          {flash.message}
        </Alert>
      )}

      <StatsCards stats={stats} loading={statsLoading} />

      <Row>
        <Col md="12">
          <Card className="strpied-tabled-with-hover">
            <Card.Header>
              <Card.Title as="h4">Проекты</Card.Title>
            </Card.Header>
            <Card.Body className="table-full-width px-0 pb-3">
              <ProjectsGrid
                selectedProject={selectedProject}
                onSelect={(project) => {
                  if (selectedProject && selectedProject.id === project.id) return;
                  setSelectedProject(project);
                  setSelectedTask(null);
                }}
                onAdd={() => setProjectModal({ show: true, project: null })}
                onEdit={(project) => {
                  if (project) setProjectModal({ show: true, project });
                }}
                onDelete={(project) => {
                  if (project) setConfirm({ type: "project", item: project });
                }}
                onError={notifyError}
                reloadKey={projectsReloadKey}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col md="12">
          <Card className="strpied-tabled-with-hover">
            <Card.Header className="d-flex flex-wrap justify-content-between align-items-start">
              <div>
                <Card.Title as="h4">Задачи</Card.Title>
                <p className="card-category">
                  {selectedProject
                    ? `Задачи проекта «${selectedProject.name}»`
                    : "Все задачи всех проектов"}
                </p>
              </div>
              <div className="project-filter-chip">
                <i className="fas fa-filter mr-1" />
                {selectedProject ? (
                  <>
                    <span className="mr-2">
                      Проект: <strong>{selectedProject.name}</strong>
                    </span>
                    <button
                      type="button"
                      className="chip-reset"
                      onClick={() => setSelectedProject(null)}
                    >
                      показать все
                    </button>
                  </>
                ) : (
                  <span>Все проекты</span>
                )}
                <span className="task-counter ml-2">{formatNumber(tasks.length)}</span>
              </div>
            </Card.Header>
            <Card.Body className="table-full-width px-0 pb-3">
              <TasksGrid
                tasks={tasks}
                loading={tasksLoading}
                selectedTask={selectedTask}
                onSelect={setSelectedTask}
                onAdd={openNewTask}
                onEdit={(task) => {
                  if (task) setTaskModal({ show: true, task });
                }}
                onDelete={(task) => {
                  if (task) setConfirm({ type: "task", item: task });
                }}
                canAddTask={projectOptions.length > 0}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <ProjectModal
        show={projectModal.show}
        project={projectModal.project}
        onClose={() => setProjectModal({ show: false, project: null })}
        onSubmit={handleProjectSubmit}
      />

      <TaskModal
        show={taskModal.show}
        task={taskModal.task}
        projects={projectOptions}
        defaultProjectId={selectedProject ? selectedProject.id : undefined}
        onClose={() => setTaskModal({ show: false, task: null })}
        onSubmit={handleTaskSubmit}
      />

      <ConfirmModal
        show={Boolean(confirm)}
        title={confirm && confirm.type === "project" ? "Удалить проект?" : "Удалить задачу?"}
        message={
          confirm && confirm.type === "project"
            ? `Проект «${confirm.item.name}» и все его задачи будут удалены безвозвратно.`
            : confirm
            ? `Задача «${confirm.item.name}» будет удалена безвозвратно.`
            : ""
        }
        busy={deleteBusy}
        onConfirm={confirmDelete}
        onCancel={() => setConfirm(null)}
      />
    </Container>
  );
}

export default Dashboard;
