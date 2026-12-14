import React from "react";
import { AgGridReact } from "ag-grid-react";
import { Button, Form, Spinner } from "react-bootstrap";

import { projectsApi } from "api/projects";
import { formatDateOnly, formatNumber } from "utils/format";
import gridLocale from "utils/gridLocale";

const PAGE_SIZE = 100;

const defaultColDef = {
  sortable: true,
  resizable: true,
  flex: 1,
  minWidth: 110
};

const getRowId = (params) => String(params.data.id);

const columnDefs = [
  { headerName: "ID", field: "id", maxWidth: 60, type: "numericColumn" },
  {
    headerName: "Название",
    field: "name",
    minWidth: 180,
    flex: 2,
    cellClass: "cell-strong",
    tooltipValueGetter: (params) => params.value
  },
  {
    headerName: "Описание",
    field: "description",
    minWidth: 350,
    flex: 3,
    wrapText: true,
    autoHeight: true,
    cellClass: "cell-wrap",
    tooltipValueGetter: (params) => params.value
  },
  {
    headerName: "Участники",
    field: "members_count",
    maxWidth: 110,
    type: "numericColumn",
    valueFormatter: (params) => formatNumber(params.value)
  },
  {
    headerName: "Создан",
    field: "create_date",
    minWidth: 125,
    valueFormatter: (params) => formatDateOnly(params.value)
  }
];

function ProjectsGrid({
  selectedProject,
  onSelect,
  onAdd,
  onEdit,
  onDelete,
  onError,
  reloadKey
}) {
  const gridApiRef = React.useRef(null);
  const selectedProjectRef = React.useRef(null);
  const [search, setSearch] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [projects, setProjects] = React.useState([]);

  const syncSelection = React.useCallback(() => {
    const api = gridApiRef.current;
    if (!api) return;

    const selectedId = selectedProjectRef.current;
    if (selectedId == null) {
      api.deselectAll();
      return;
    }

    const node = api.getRowNode(String(selectedId));
    if (!node) {
      api.deselectAll();
      return;
    }
    if (!node.isSelected()) node.setSelected(true);
  }, []);

  const loadProjects = React.useCallback(async () => {
    setLoading(true);
    try {
      let offset = 0;
      let total = Infinity;
      let rows = [];

      while (rows.length < total) {
        const response = await projectsApi.list({ limit: PAGE_SIZE, offset });
        rows = rows.concat(response.data);
        total = response.total;
        offset += PAGE_SIZE;
        if (response.data.length === 0) break;
      }

      setProjects(rows);
    } catch (error) {
      onError(error.message);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  }, [onError]);

  const onGridReady = React.useCallback(
    (params) => {
      gridApiRef.current = params.api;
      syncSelection();
    },
    [syncSelection]
  );

  React.useLayoutEffect(() => {
    selectedProjectRef.current = selectedProject ? selectedProject.id : null;
    syncSelection();
  }, [selectedProject, syncSelection]);

  React.useEffect(() => {
    loadProjects();
  }, [loadProjects, reloadKey]);

  return (
    <>
      <div className="table-toolbar">
        <div className="table-toolbar-actions">
          <Button variant="primary" className="btn-fill" size="sm" onClick={onAdd}>
            <i className="fas fa-plus mr-1" /> Добавить проект
          </Button>
          <Button
            variant="info"
            className="btn-simple"
            size="sm"
            onClick={() => onEdit(selectedProject)}
            disabled={!selectedProject}
          >
            <i className="fas fa-pen mr-1" /> Изменить
          </Button>
          <Button
            variant="danger"
            className="btn-simple"
            size="sm"
            onClick={() => onDelete(selectedProject)}
            disabled={!selectedProject}
          >
            <i className="fas fa-trash mr-1" /> Удалить
          </Button>
          {loading && <Spinner animation="border" size="sm" className="ml-2 text-muted" />}
        </div>
        <div className="table-toolbar-search">
          <i className="fas fa-search" />
          <Form.Control
            size="sm"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Поиск по названию или описанию"
            aria-label="Поиск проектов"
          />
        </div>
      </div>

      <div className="ag-theme-quartz grid-wrapper projects-grid">
        <AgGridReact
          rowData={projects}
          loading={loading}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          quickFilterText={search}
          rowSelection="single"
          suppressRowClickSelection={false}
          getRowId={getRowId}
          onGridReady={onGridReady}
          onModelUpdated={syncSelection}
          onRowClicked={(event) => {
            if (!event.node.isSelected()) event.node.setSelected(true);
            onSelect(event.data);
          }}
          overlayNoRowsTemplate="<span class='ag-overlay-no-rows-center'>Проекты не найдены</span>"
          localeText={gridLocale}
          suppressCellFocus
        />
      </div>
    </>
  );
}

export default ProjectsGrid;
