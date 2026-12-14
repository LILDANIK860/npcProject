import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Nav } from "react-bootstrap";

function Sidebar({ color, image, routes }) {
  const location = useLocation();
  const activeRoute = (routeName) =>
    location.pathname.indexOf(routeName) > -1 ? "active" : "";

  return (
    <div className="sidebar" data-image={image} data-color={color}>
      <div
        className="sidebar-background"
        style={{ backgroundImage: `url(${image})` }}
      />
      <div className="sidebar-wrapper">
        <div className="logo d-flex align-items-center justify-content-start">
          <NavLink to="/admin/dashboard" className="simple-text logo-mini mx-1">
            <div className="logo-img">
              <i className="nc-icon nc-vector" />
            </div>
          </NavLink>
          <NavLink to="/admin/dashboard" className="simple-text logo-normal">
            Project Hub
          </NavLink>
        </div>
        <Nav>
          {routes.map((route, key) => (
            <li className={activeRoute(route.layout + route.path)} key={key}>
              <NavLink
                to={route.layout + route.path}
                className="nav-link"
                activeClassName="active"
              >
                <i className={route.icon} />
                <p>{route.name}</p>
              </NavLink>
            </li>
          ))}
        </Nav>
      </div>
    </div>
  );
}

export default Sidebar;
