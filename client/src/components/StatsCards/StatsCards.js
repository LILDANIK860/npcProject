import React from "react";
import { Card, Col, Row, Spinner } from "react-bootstrap";

import { formatDateNumeric, formatNumber } from "utils/format";

function StatsCards({ stats, loading }) {
  const renderValue = (raw, formatter = formatNumber) => {
    if (loading) return <Spinner animation="border" size="sm" />;
    return formatter(raw);
  };

  const nextDeadline = stats.next_deadline ? formatDateNumeric(stats.next_deadline) : "—";

  const cards = [
    {
      title: "Проекты",
      value: renderValue(stats.projects_count),
      icon: "nc-vector",
      color: "text-primary",
      footerIcon: "fas fa-layer-group",
      footer: "в рабочей области"
    },
    {
      title: "Задачи",
      value: renderValue(stats.tasks_count),
      icon: "nc-paper-2",
      color: "text-success",
      footerIcon: "fas fa-tasks",
      footer: "во всех проектах"
    },
    {
      title: "Участники",
      value: renderValue(stats.members_total),
      icon: "nc-single-02",
      color: "text-warning",
      footerIcon: "fas fa-users",
      footer: "задействовано в проектах"
    },
    {
      title: "Ближайший срок",
      value: renderValue(nextDeadline, (v) => v),
      icon: "nc-watch-time",
      color: "text-danger",
      footerIcon: "far fa-clock",
      footer: `${formatNumber(stats.tasks_soon || 0)} задач(и) в ближайшие 30 дней`
    }
  ];

  return (
    <Row>
      {cards.map((card) => (
        <Col lg="3" sm="6" key={card.title}>
          <Card className="card-stats">
            <Card.Body>
              <Row>
                <Col xs="5">
                  <div className="icon-big text-center icon-warning">
                    <i className={`nc-icon ${card.icon} ${card.color}`} />
                  </div>
                </Col>
                <Col xs="7">
                  <div className="numbers">
                    <p className="card-category">{card.title}</p>
                    <Card.Title as="h4">{card.value}</Card.Title>
                  </div>
                </Col>
              </Row>
            </Card.Body>
            <Card.Footer>
              <hr />
              <div className="stats">
                <i className={`${card.footerIcon} mr-1`} />
                {card.footer}
              </div>
            </Card.Footer>
          </Card>
        </Col>
      ))}
    </Row>
  );
}

export default StatsCards;
