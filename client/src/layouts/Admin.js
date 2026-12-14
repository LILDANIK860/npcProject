import React from "react";
import { Redirect, Route, Switch, useLocation } from "react-router-dom";

import AdminNavbar from "components/Navbars/AdminNavbar";
import Footer from "components/Footer/Footer";
import Sidebar from "components/Sidebar/Sidebar";

import routes from "routes.js";

import sidebarImage from "assets/img/sidebar-3.jpg";

function Admin() {
  const location = useLocation();
  const mainPanel = React.useRef(null);

  const renderRoutes = (appRoutes) =>
    appRoutes.map((route, key) => {
      if (route.layout !== "/admin") return null;

      return (
        <Route
          path={route.layout + route.path}
          render={(props) => <route.component {...props} />}
          key={key}
        />
      );
    });

  React.useEffect(() => {
    if (mainPanel.current) {
      mainPanel.current.scrollTop = 0;
    }
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    if (window.innerWidth < 993 && document.documentElement.className.indexOf("nav-open") !== -1) {
      document.documentElement.classList.toggle("nav-open");
      const element = document.getElementById("bodyClick");
      if (element) element.parentNode.removeChild(element);
    }
  }, [location]);

  return (
    <div className="wrapper">
      <Sidebar color="teal" image={sidebarImage} routes={routes} />
      <div className="main-panel" ref={mainPanel}>
        <AdminNavbar />
        <div className="content">
          <Switch>
            {renderRoutes(routes)}
            <Redirect from="/admin" to="/admin/dashboard" />
            <Redirect to="/admin/dashboard" />
          </Switch>
        </div>
        <Footer />
      </div>
    </div>
  );
}

export default Admin;
