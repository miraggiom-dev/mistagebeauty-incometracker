import { useContext, useEffect, useState } from "react";
import { Icon } from "../ui/Icon";
import { Card } from "../ui/Card";
import {
  PaymentMethodsContext,
  colorForMethod,
  localDateKey,
  longDate,
  money,
  monthLabel,
  shortDate,
  type PaymentMethod,
  type Transaction,
} from "../../features/shared/model";

export function SelectMonth({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(Number(value.slice(0, 4)));
  const currentMonth = localDateKey().slice(0, 7);

  useEffect(() => {
    if (open) setViewYear(Number(value.slice(0, 4)));
  }, [open, value]);

  return (
    <div className="picker-wrap">
      <button
        type="button"
        className={`month-select ${open ? "open" : ""}`}
        onClick={() => setOpen((current) => !current)}
      >
        <Icon name="calendar" size={17} />
        <span>{monthLabel(value)}</span>
        <b>⌄</b>
      </button>
      {open && (
        <div className="month-popover">
          <div className="picker-header">
            <button
              type="button"
              aria-label="Año anterior"
              onClick={() => setViewYear((year) => year - 1)}
            >
              ←
            </button>
            <strong>{viewYear}</strong>
            <button
              type="button"
              aria-label="Año siguiente"
              onClick={() => setViewYear((year) => year + 1)}
            >
              →
            </button>
          </div>
          <div className="month-grid">
            {Array.from({ length: 12 }, (_, index) => {
              const month = `${viewYear}-${String(index + 1).padStart(2, "0")}`;
              return (
                <button
                  type="button"
                  key={month}
                  className={value === month ? "active" : ""}
                  onClick={() => {
                    onChange(month);
                    setOpen(false);
                  }}
                >
                  {new Intl.DateTimeFormat("es-ES", { month: "short" })
                    .format(new Date(viewYear, index, 1))
                    .replace(".", "")}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className="picker-today"
            onClick={() => {
              onChange(currentMonth);
              setViewYear(Number(currentMonth.slice(0, 4)));
              setOpen(false);
            }}
          >
            Ir a hoy · {monthLabel(currentMonth)}
          </button>
        </div>
      )}
    </div>
  );
}

export function SelectYear({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const currentYear = new Date().getFullYear();
  const selectedYear = Number(value);
  const startYear = Math.min(currentYear - 10, selectedYear);
  const endYear = Math.max(currentYear + 5, selectedYear);
  const years = Array.from(
    { length: endYear - startYear + 1 },
    (_, index) => startYear + index,
  );
  return (
    <div className="year-picker">
      <button
        type="button"
        className="year-pill"
        onClick={() => setOpen((current) => !current)}
      >
        {value} <span>⌄</span>
      </button>
      {open && (
        <div className="year-menu">
          {years.map((year) => (
            <button
              type="button"
              key={year}
              className={String(year) === value ? "active" : ""}
              onClick={() => {
                onChange(String(year));
                setOpen(false);
              }}
            >
              {year}
              {String(year) === value && <Icon name="check" size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function CalendarPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = new Date(`${value}T12:00:00`);
  const [viewDate, setViewDate] = useState(
    new Date(selected.getFullYear(), selected.getMonth(), 1),
  );

  useEffect(() => {
    if (open)
      setViewDate(new Date(selected.getFullYear(), selected.getMonth(), 1));
  }, [open, value]);

  const firstDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
  const calendarStart = new Date(firstDay);
  calendarStart.setDate(1 - firstDay.getDay());
  const days = Array.from({ length: 42 }, (_, index) => {
    const day = new Date(calendarStart);
    day.setDate(calendarStart.getDate() + index);
    return day;
  });
  const toKey = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const todayKey = localDateKey();
  return (
    <div className="picker-wrap date-picker-wrap">
      <button
        type="button"
        className={`date-trigger ${open ? "open" : ""}`}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{longDate(value)}</span>
        <Icon name="calendar" size={17} />
      </button>
      {open && (
        <div className="calendar-popover">
          <div className="picker-header">
            <button
              type="button"
              aria-label="Mes anterior"
              onClick={() =>
                setViewDate(
                  new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1),
                )
              }
            >
              ←
            </button>
            <strong>
              {monthLabel(
                `${viewDate.getFullYear()}-${String(viewDate.getMonth() + 1).padStart(2, "0")}`,
              )}
            </strong>
            <button
              type="button"
              aria-label="Mes siguiente"
              onClick={() =>
                setViewDate(
                  new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1),
                )
              }
            >
              →
            </button>
          </div>
          <div className="calendar-week">
            {["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sá"].map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          <div className="calendar-grid">
            {days.map((day) => {
              const key = toKey(day);
              return (
                <button
                  type="button"
                  key={key}
                  className={`${day.getMonth() !== viewDate.getMonth() ? "outside" : ""} ${key === value ? "active" : ""} ${key === todayKey ? "today" : ""}`}
                  onClick={() => {
                    onChange(key);
                    setOpen(false);
                  }}
                >
                  {day.getDate()}
                </button>
              );
            })}
          </div>
          <div className="calendar-footer">
            <button type="button" onClick={() => setOpen(false)}>
              Cerrar
            </button>
            <button
              type="button"
              onClick={() => {
                const today = new Date();
                onChange(todayKey);
                setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
                setOpen(false);
              }}
            >
              Hoy
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function CustomSelect({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const { colors } = useContext(PaymentMethodsContext);
  return (
    <div className="custom-select">
      <button
        type="button"
        className={open ? "open" : ""}
        onClick={() => setOpen((current) => !current)}
      >
        <span>
          <i style={{ background: colors[value] || colorForMethod(value) }} />
          {value}
        </span>
        <b>⌄</b>
      </button>
      {open && (
        <div className="custom-select-menu">
          {options.map((option) => (
            <button
              type="button"
              key={option}
              className={option === value ? "active" : ""}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              <span>
                <i
                  style={{
                    background: colors[option] || colorForMethod(option),
                  }}
                />
                {option}
              </span>
              {option === value && <Icon name="check" size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Donut({
  data,
  total,
  size = 164,
}: {
  data: Record<PaymentMethod, number>;
  total: number;
  size?: number;
}) {
  const { methods, colors } = useContext(PaymentMethodsContext);
  let offset = 0;
  const gradient = methods
    .map((method) => {
      const start = offset;
      offset += total ? (data[method] / total) * 100 : 0;
      return `${colors[method] || colorForMethod(method)} ${start}% ${offset}%`;
    })
    .join(", ");
  return (
    <div
      className="donut"
      style={{
        width: size,
        height: size,
        background: `conic-gradient(${gradient})`,
      }}
    >
      <div>
        <small>TOTAL</small>
        <strong>{money(total)}</strong>
      </div>
    </div>
  );
}

export function TransactionTable({
  transactions,
  compact = false,
  canManage = true,
  onEdit,
  onDelete,
}: {
  transactions: Transaction[];
  compact?: boolean;
  canManage?: boolean;
  onEdit?: (t: Transaction) => void;
  onDelete?: (t: Transaction) => void;
}) {
  const { colors } = useContext(PaymentMethodsContext);

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Detalle</th>
            <th>Método</th>
            <th className="align-right">Ingreso</th>
            {!compact && canManage && <th />}
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => (
            <tr key={t.id}>
              <td>
                <b>{shortDate(t.date)}</b>
                <small>
                  {new Date(`${t.date}T12:00:00`).toLocaleDateString("es-ES", {
                    weekday: "long",
                  })}
                </small>
              </td>
              <td>{t.note || "Servicio de belleza"}</td>
              <td>
                <span className="method-tag">
                  <i
                    style={{
                      background: colors[t.method] || colorForMethod(t.method),
                    }}
                  />
                  {t.method}
                </span>
              </td>
              <td className="amount">{money(t.amount)}</td>
              {!compact && canManage && (
                <td className="row-actions">
                  <button onClick={() => onEdit?.(t)} aria-label="Editar">
                    <Icon name="edit" size={16} />
                  </button>
                  <button onClick={() => onDelete?.(t)} aria-label="Eliminar">
                    <Icon name="trash" size={16} />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
