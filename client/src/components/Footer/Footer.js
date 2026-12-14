import React from "react";
import { Container } from "react-bootstrap";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer px-0 px-lg-3">
      <Container fluid>
        <nav>
          <p className="copyright text-center">
            © {year} Project Hub — тестовое задание.
            Дизайн:{" "}
            <a
              href="https://www.creative-tim.com/product/light-bootstrap-dashboard-react"
              target="_blank"
              rel="noopener noreferrer"
            >
              Light Bootstrap Dashboard React
            </a>{" "}
            (Creative Tim).
          </p>
        </nav>
      </Container>
    </footer>
  );
}

export default Footer;
