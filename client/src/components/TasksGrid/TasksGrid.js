import React from "react";
import { AgGridReact } from "ag-grid-react";
import { Button, Form } from "react-bootstrap";

import { daysUntil, deadlineLabel, formatDateOnly } from "utils/format";
import gridLocale from "utils/gridLocale";

function DeadlineRenderer(params) {
  const days = daysUntil(params.value);
  let tone = "deadline-ok";
  if (days !== null && days < 0) tone = "deadline-overdue";
  else if (days !== null && days <= 7) tone = "deadline-soon";

  return (
    <span className={`deadline-cell ${tone}`}>
      <span className="deadline-date">{formatDateOnly(params.value)}</span>
      <span className="deadline-note">{deadlineLabel(params.value)}</span>
    </span>
  );
}

const columnDefs = [
  { headerName: "ID", field: "id", maxWidth: 55, type: "numericColumn" },
  {
    headerName: "Задача",
    field: "name",
    minWidth: 180,
    flex: 2,
    cellClass: "cell-strong",
    tooltipValueGetter: (params) => params.value
  },
  {
    headerName: "Описание",
    field: "description",
    minWidth: 160,
    flex: 3,
    wrapText: true,
    autoHeight: true,
    cellClass: "cell-wrap",
    tooltipValueGetter: (params) => params.value
  },
  {
    headerName: "Проект",
    field: "project_name",
    minWidth: 120,
    flex: 1,
    tooltipValueGetter: (params) => params.value
  },
  {
    headerName: "Срок сдачи",
    field: "submission_date",
    minWidth: 145,
    cellRenderer: DeadlineRenderer
  },
  {
    headerName: "Создана",
    field: "create_date",
    minWidth: 140,
    valueFormatter: (params) => formatDateOnly(params.value)
  }
];

const defaultColDef = {
  sortable: true,
  resizable: true,
  flex: 1,
  minWidth: 100,
  filter: "agTextColumnFilter"
};

const getRowId = (params) => String(params.data.id);

function TasksGrid({
  tasks,
  loading,
  selectedTask,
  onSelect,
  onAdd,
  onEdit,
  onDelete,
  canAddTask
}) {
  const [search, setSearch] = React.useState("");
  const gridApiRef = React.useRef(null);
  const selectedTaskRef = React.useRef(null);

  const syncSelection = React.useCallback(() => {
    const api = gridApiRef.current;
    if (!api) return;

    const selectedId = selectedTaskRef.current;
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

  React.useLayoutEffect(() => {
    selectedTaskRef.current = selectedTask ? selectedTask.id : null;
    syncSelection();
  }, [selectedTask, tasks, syncSelection]);

  return (
    <>
      <div className="table-toolbar">
        <div className="table-toolbar-actions">
          <Button
            variant="primary"
            className="btn-fill"
            size="sm"
            onClick={onAdd}
            disabled={!canAddTask}
          >
            <i className="fas fa-plus mr-1" /> Добавить задачу
          </Button>
          <Button
            variant="info"
            className="btn-simple"
            size="sm"
            onClick={() => onEdit(selectedTask)}
            disabled={!selectedTask}
          >
            <i className="fas fa-pen mr-1" /> Изменить
          </Button>
          <Button
            variant="danger"
            className="btn-simple"
            size="sm"
            onClick={() => onDelete(selectedTask)}
            disabled={!selectedTask}
          >
            <i className="fas fa-trash mr-1" /> Удалить
          </Button>
        </div>
        <div className="table-toolbar-search">
          <i className="fas fa-search" />
          <Form.Control
            size="sm"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Быстрый поиск по задачам"
            aria-label="Поиск задач"
          />
        </div>
      </div>

      <div className="ag-theme-quartz grid-wrapper tasks-grid">
        <AgGridReact
          rowData={tasks}
          loading={loading}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          pagination
          paginationPageSize={10}
          paginationPageSizeSelector={[10, 20, 50]}
          rowSelection="single"
          suppressRowClickSelection={false}
          getRowId={getRowId}
          quickFilterText={search}
          onGridReady={(params) => {
            gridApiRef.current = params.api;
            syncSelection();
          }}
          onModelUpdated={syncSelection}
          onRowClicked={(event) => {
            if (!event.node.isSelected()) event.node.setSelected(true);
            onSelect(event.data);
          }}
          overlayNoRowsTemplate="<span class='ag-overlay-no-rows-center'>Задачи не найдены</span>"
          localeText={gridLocale}
          suppressCellFocus
        />
      </div>
    </>
  );
}

export default TasksGrid;
