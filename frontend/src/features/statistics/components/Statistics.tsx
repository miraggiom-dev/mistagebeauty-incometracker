import { useContext } from "react";
import { Card } from "../../../components/ui/Card";
import { Icon } from "../../../components/ui/Icon";
import { PageHeader } from "../../../components/layout";
import {
  Donut,
  SelectMonth,
  SelectYear,
} from "../../../components/shared/Controls";
import {
  PaymentMethodsContext,
  colorForMethod,
  money,
  monthLabel,
  previousMonthKey,
  shortDate,
  type Transaction,
} from "../../shared/model";
import { getMonthlyStatistics } from "../../../application/statistics/statisticsCalculations";

export function Statistics({
  transactions,
  selectedMonth,
  onMonthChange,
}: {
  transactions: Transaction[];
  selectedMonth: string;
  onMonthChange: (month: string) => void;
}) {
  const { methods, colors } = useContext(PaymentMethodsContext);
  const previousKey = previousMonthKey(selectedMonth);
  const {
    total,
    activeDays,
    byMethod,
    monthHistory,
    previousTotal,
    monthlyChange,
    bestDay,
  } = getMonthlyStatistics(transactions, selectedMonth, methods, previousKey);
  const max = Math.max(...monthHistory, 1);
  const topMethod = methods
    .map((method) => ({ method, total: byMethod[method] ?? 0 }))
    .sort((a, b) => b.total - a.total)[0];
  const selectedMonthIndex = Number(selectedMonth.slice(5, 7)) - 1;
  return (
    <>
      <PageHeader
        eyebrow="ANÁLISIS DE RESULTADOS"
        title="Estadísticas"
        subtitle="Descubre cómo está creciendo Mistage Beauty."
      />
      <div className="toolbar">
        <div>
          <p className="section-kicker">VISTA GENERAL</p>
          <h2>Rendimiento de {monthLabel(selectedMonth).toLowerCase()}</h2>
        </div>
        <SelectMonth value={selectedMonth} onChange={onMonthChange} />
      </div>
      <div className="metric-grid stats-metrics">
        <Card>
          <span className="metric-icon">
            <Icon name="wallet" />
          </span>
          <p>Ingresos mensuales</p>
          <strong>{money(total)}</strong>
          <small>
            {monthlyChange === null
              ? "Sin datos del mes anterior"
              : `${monthlyChange >= 0 ? "+" : ""}${monthlyChange.toFixed(1)}% vs. ${monthLabel(previousKey).replace(/\sde\s\d{4}$/, "")}`}
          </small>
        </Card>
        <Card>
          <span className="metric-icon">
            <Icon name="sparkle" />
          </span>
          <p>Método principal</p>
          <strong>{topMethod?.total ? topMethod.method : "Sin datos"}</strong>
          <small>
            {topMethod?.total && total
              ? `${Math.round((topMethod.total / total) * 100)}% de los ingresos`
              : "Sin movimientos"}
          </small>
        </Card>
        <Card>
          <span className="metric-icon">
            <Icon name="calendar" />
          </span>
          <p>Mejor día</p>
          <strong>{bestDay ? shortDate(bestDay[0]) : "Sin datos"}</strong>
          <small>{money(bestDay?.[1] || 0)}</small>
        </Card>
        <Card>
          <span className="metric-icon">
            <Icon name="chart" />
          </span>
          <p>Promedio diario</p>
          <strong>{money(activeDays ? total / activeDays : 0)}</strong>
          <small>Por día activo</small>
        </Card>
      </div>
      <div className="stats-grid">
        <Card className="chart-card">
          <div className="card-heading">
            <div>
              <span>MÉTODOS DE PAGO</span>
              <h3>Distribución de ingresos</h3>
            </div>
          </div>
          <div className="donut-layout">
            <Donut data={byMethod} total={total} size={180} />
            <div className="detail-bars">
              {methods.map((m) => (
                <div key={m}>
                  <span>
                    {m}
                    <b>{money(byMethod[m])}</b>
                  </span>
                  <i>
                    <em
                      style={{
                        width: `${(byMethod[m] / Math.max(...Object.values(byMethod), 1)) * 100}%`,
                        background: colors[m] || colorForMethod(m),
                      }}
                    />
                  </i>
                </div>
              ))}
            </div>
          </div>
        </Card>
        <Card className="chart-card annual-card">
          <div className="card-heading">
            <div>
              <span>HISTORIAL ANUAL</span>
              <h3>Ingresos por mes</h3>
            </div>
            <SelectYear
              value={selectedMonth.slice(0, 4)}
              onChange={(year) =>
                onMonthChange(`${year}-${selectedMonth.slice(5, 7)}`)
              }
            />
          </div>
          <div className="line-chart">
            <svg viewBox="0 0 600 190" preserveAspectRatio="none">
              <defs>
                <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#CE9191" stopOpacity=".28" />
                  <stop offset="1" stopColor="#CE9191" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                className="area"
                d={`M0 190 ${monthHistory.map((v, i) => `L${i * (600 / 11)} ${180 - (v / max) * 145}`).join(" ")} L600 190Z`}
              />
              <polyline
                points={monthHistory
                  .map((v, i) => `${i * (600 / 11)},${180 - (v / max) * 145}`)
                  .join(" ")}
              />
              {monthHistory.map((v, i) => (
                <circle
                  key={i}
                  cx={i * (600 / 11)}
                  cy={180 - (v / max) * 145}
                  r={i === selectedMonthIndex ? 6 : 3}
                />
              ))}
            </svg>
            <div className="month-labels">
              {[
                "Ene",
                "Feb",
                "Mar",
                "Abr",
                "May",
                "Jun",
                "Jul",
                "Ago",
                "Sep",
                "Oct",
                "Nov",
                "Dic",
              ].map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
          </div>
        </Card>
      </div>
      <Card className="comparison-card">
        <div className="card-heading">
          <div>
            <span>COMPARACIÓN</span>
            <h3>Mes actual vs. mes anterior</h3>
          </div>
          <b className="trend">
            {monthlyChange === null
              ? "Sin comparación"
              : `${monthlyChange >= 0 ? "+" : ""}${monthlyChange.toFixed(1)}%`}
          </b>
        </div>
        <div className="comparison-bars">
          <div>
            <span>{monthLabel(selectedMonth)}</span>
            <i>
              <em
                style={{
                  width: `${Math.max(total, previousTotal) ? (total / Math.max(total, previousTotal)) * 88 : 0}%`,
                }}
              />
            </i>
            <b>{money(total)}</b>
          </div>
          <div>
            <span>{monthLabel(previousKey)}</span>
            <i>
              <em
                style={{
                  width: `${Math.max(total, previousTotal) ? (previousTotal / Math.max(total, previousTotal)) * 88 : 0}%`,
                }}
              />
            </i>
            <b>{money(previousTotal)}</b>
          </div>
        </div>
      </Card>
    </>
  );
}
