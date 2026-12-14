import React from "react";
import { useLocation } from "react-router-dom";
import { Button, Container, Navbar } from "react-bootstrap";

import routes from "routes.js";

function AdminNavbar() {
  const location = useLocation();

  const getBrandText = () => {
    const route = routes.find(
      (item) => location.pathname.indexOf(item.layout + item.path) !== -1
    );
    return route ? route.name : "Project Hub";
  };

  function mobileSidebarToggle(event) {
    event.preventDefault();
    document.documentElement.classList.toggle("nav-open");
    if (document.getElementById("bodyClick")) return;

    const node = document.createElement("div");
    node.id = "bodyClick";
    node.onclick = function onClick() {
      this.parentElement.removeChild(this);
      document.documentElement.classList.toggle("nav-open");
    };
    document.body.appendChild(node);
  }

  return (
    <Navbar bg="light" expand="lg" className="admin-navbar">
      <Container fluid>
        <div className="d-flex justify-content-center align-items-center ml-2 ml-lg-0">
          <Button
            variant="dark"
            className="d-lg-none btn-fill d-flex justify-content-center align-items-center rounded-circle p-2"
            onClick={mobileSidebarToggle}
            aria-label="Открыть меню"
          >
            <i className="fas fa-ellipsis-v" />
          </Button>
          <Navbar.Brand
            href="/admin/dashboard"
            onClick={(event) => event.preventDefault()}
            className="mr-2"
          >
            {getBrandText()}
          </Navbar.Brand>
        </div>
      </Container>
    </Navbar>
  );
}

export default AdminNavbar;
