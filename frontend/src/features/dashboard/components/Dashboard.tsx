import { useContext } from "react";
import { Card } from "../../../components/ui/Card";
import { Icon } from "../../../components/ui/Icon";
import { PageHeader } from "../../../components/layout";
import {
  Donut,
  SelectMonth,
  TransactionTable,
} from "../../../components/shared/Controls";
import {
  PaymentMethodsContext,
  colorForMethod,
  money,
  monthLabel,
  previousMonthKey,
  shortDate,
  weekStart,
  type Transaction,
} from "../../shared/model";
import {
  getActiveDayCount,
  getBestIncomeDay,
  getIncomeByPaymentMethod,
  getMonthTransactions,
  getPercentageChange,
  sumIncome,
} from "../../../application/income/incomeCalculations";
import type { Page } from "../../../types/navigation";

export function Dashboard({
  transactions,
  selectedMonth,
  onMonthChange,
  onAdd,
  onNavigate,
  userName,
  goal,
}: {
  transactions: Transaction[];
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  onAdd: () => void;
  onNavigate: (page: Page) => void;
  userName: string;
  goal: number;
}) {
  const { methods, colors } = useContext(PaymentMethodsContext);
  const monthly = getMonthTransactions(transactions, selectedMonth);
  const total = sumIncome(monthly);
  const activeDays = getActiveDayCount(monthly);
  const byMethod = getIncomeByPaymentMethod(monthly, methods);
  const weekGroups = new Map<string, number>();
  monthly.forEach((transaction) =>
    weekGroups.set(
      weekStart(transaction.date),
      (weekGroups.get(weekStart(transaction.date)) || 0) + transaction.amount,
    ),
  );
  const weeks = [...weekGroups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, value]) => value);
  const previousTotal = sumIncome(
    getMonthTransactions(transactions, previousMonthKey(selectedMonth)),
  );
  const monthlyChange = getPercentageChange(total, previousTotal);
  const weeklyChange =
    weeks.length > 1 && weeks.at(-2)
      ? getPercentageChange(weeks.at(-1)!, weeks.at(-2)!)
      : null;
  const safeGoal = Math.max(goal, 1);
  const maxWeek = Math.max(...weeks, 1);
  const bestDay = getBestIncomeDay(monthly);
  return (
    <>
      <PageHeader
        eyebrow="TU ESPACIO FINANCIERO"
        title={`Hola, ${userName.split(" ")[0]}`}
        subtitle="Tu negocio está floreciendo. Aquí tienes el resumen."
        action={
          <button className="primary-btn desktop-action" onClick={onAdd}>
            <Icon name="plus" /> Nuevo ingreso
          </button>
        }
      />
      <div className="toolbar">
        <div>
          <p className="section-kicker">RESUMEN GENERAL</p>
          <h2>{monthLabel(selectedMonth)}</h2>
        </div>
        <SelectMonth value={selectedMonth} onChange={onMonthChange} />
      </div>

      <div className="hero-grid">
        <Card className="income-hero">
          <div className="hero-copy">
            <span>Ingresos del mes</span>
            <strong>{money(total)}</strong>
            <p>
              <b>
                {monthlyChange === null
                  ? "Sin comparación"
                  : `${monthlyChange >= 0 ? "+" : ""}${monthlyChange.toFixed(1)}%`}
              </b>{" "}
              frente a{" "}
              {monthLabel(previousMonthKey(selectedMonth)).replace(
                /\sde\s\d{4}$/,
                "",
              )}
            </p>
          </div>
          <div className="mini-bars">
            {weeks.map((value, i) => (
              <span
                key={i}
                style={{ height: `${26 + (value / maxWeek) * 64}px` }}
              />
            ))}
          </div>
          <div className="floral-orb">MB</div>
        </Card>
        <Card className="goal-card">
          <div className="card-heading">
            <div>
              <span>Objetivo mensual</span>
              <h3>{money(goal)}</h3>
            </div>
            <b>{Math.round((total / safeGoal) * 100)}%</b>
          </div>
          <div className="progress">
            <span
              style={{ width: `${Math.min((total / safeGoal) * 100, 100)}%` }}
            />
          </div>
          <p>
            Te faltan <strong>{money(Math.max(goal - total, 0))}</strong> para
            alcanzar tu meta.
          </p>
        </Card>
      </div>

      <div className="metric-grid">
        <Card>
          <span className="metric-icon">
            <Icon name="wallet" />
          </span>
          <p>Movimientos</p>
          <strong>{monthly.length}</strong>
          <small>Pagos registrados</small>
        </Card>
        <Card>
          <span className="metric-icon">
            <Icon name="calendar" />
          </span>
          <p>Días trabajados</p>
          <strong>{activeDays}</strong>
          <small>Con actividad</small>
        </Card>
        <Card>
          <span className="metric-icon">
            <Icon name="chart" />
          </span>
          <p>Promedio diario</p>
          <strong>{money(activeDays ? total / activeDays : 0)}</strong>
          <small>Por día activo</small>
        </Card>
        <Card>
          <span className="metric-icon">
            <Icon name="sparkle" />
          </span>
          <p>Mejor día</p>
          <strong>{money(bestDay?.[1] || 0)}</strong>
          <small>{bestDay ? shortDate(bestDay[0]) : "Sin actividad"}</small>
        </Card>
      </div>

      <div className="dashboard-grid">
        <Card className="chart-card">
          <div className="card-heading">
            <div>
              <span>Ingresos por método</span>
              <h3>Distribución de pagos</h3>
            </div>
            <button
              className="text-btn"
              onClick={() => onNavigate("statistics")}
            >
              Ver análisis <Icon name="arrow" size={14} />
            </button>
          </div>
          <div className="donut-layout">
            <Donut data={byMethod} total={total} />
            <div className="legend">
              {methods.map((m) => (
                <div key={m}>
                  <i style={{ background: colors[m] || colorForMethod(m) }} />
                  <span>{m}</span>
                  <b>{total ? Math.round((byMethod[m] / total) * 100) : 0}%</b>
                </div>
              ))}
            </div>
          </div>
        </Card>
        <Card className="chart-card">
          <div className="card-heading">
            <div>
              <span>Ritmo del mes</span>
              <h3>Ingresos semanales</h3>
            </div>
            <b className="trend">
              {weeklyChange === null
                ? "Sin comparación"
                : `${weeklyChange >= 0 ? "↗" : "↘"} ${Math.abs(weeklyChange).toFixed(1)}%`}
            </b>
          </div>
          <div className="bar-chart">
            {weeks.map((value, i) => (
              <div key={i}>
                <span className="bar-value">
                  {money(value).replace(".00", "")}
                </span>
                <i
                  style={{
                    height: `${Math.max(16, (value / maxWeek) * 120)}px`,
                  }}
                />
                <small>S{i + 1}</small>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="recent-card">
        <div className="card-heading">
          <div>
            <span>ACTIVIDAD RECIENTE</span>
            <h3>Últimos movimientos</h3>
          </div>
          <button className="text-btn" onClick={() => onNavigate("income")}>
            Ver todos <Icon name="arrow" size={14} />
          </button>
        </div>
        <TransactionTable
          transactions={[...monthly].reverse().slice(0, 5)}
          compact
        />
      </Card>
    </>
  );
}
