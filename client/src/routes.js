import Dashboard from "views/Dashboard.js";
import Deadlines from "views/Deadlines.js";

const dashboardRoutes = [
  {
    path: "/dashboard",
    name: "Рабочая область",
    icon: "nc-icon nc-grid-45",
    component: Dashboard,
    layout: "/admin"
  },
  {
    path: "/deadlines",
    name: "Сроки задач",
    icon: "nc-icon nc-watch-time",
    component: Deadlines,
    layout: "/admin"
  }
];

export default dashboardRoutes;
