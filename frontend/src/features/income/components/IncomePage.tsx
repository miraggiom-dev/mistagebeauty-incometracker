import { useContext, useMemo, useState } from "react";
import { Card } from "../../../components/ui/Card";
import { Icon } from "../../../components/ui/Icon";
import { PageHeader } from "../../../components/layout";
import {
  SelectMonth,
  TransactionTable,
} from "../../../components/shared/Controls";
import {
  PaymentMethodsContext,
  colorForMethod,
  longDate,
  money,
  monthLabel,
  shortDate,
  weekStart,
  type Transaction,
} from "../../shared/model";

export function IncomePage({
  transactions,
  selectedMonth,
  onMonthChange,
  onAdd,
  onEdit,
  onDelete,
  canManage,
}: {
  transactions: Transaction[];
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  onAdd: () => void;
  onEdit: (t: Transaction) => void;
  onDelete: (t: Transaction) => void;
  canManage: boolean;
}) {
  const { methods, colors } = useContext(PaymentMethodsContext);
  const groups = useMemo(() => {
    // Select weeks represented in this month, then include every transaction
    // from those complete Tuesday–Saturday work weeks, even across month ends.
    const monthTransactions = transactions.filter((transaction) =>
      transaction.date.startsWith(selectedMonth),
    );
    const weekStarts = [
      ...new Set(
        monthTransactions.map((transaction) => weekStart(transaction.date)),
      ),
    ].sort();
    return weekStarts.map(
      (start) =>
        [
          start,
          transactions.filter(
            (transaction) => weekStart(transaction.date) === start,
          ),
        ] as [string, Transaction[]],
    );
  }, [transactions, selectedMonth]);
  const [selected, setSelected] = useState(Math.max(groups.length - 1, 0));
  const activeWeek = Math.min(selected, Math.max(groups.length - 1, 0));
  const selectedTx = groups[activeWeek]?.[1] || [];
  const selectedTotal = selectedTx.reduce((s, t) => s + t.amount, 0);
  const selectedByMethod = methods
    .map((m) => ({
      method: m,
      amount: selectedTx
        .filter((t) => t.method === m)
        .reduce((s, t) => s + t.amount, 0),
    }))
    .filter((x) => x.amount);
  return (
    <>
      <PageHeader
        eyebrow="CONTROL DE MOVIMIENTOS"
        title="Registro de ingresos"
        subtitle="Cada pago cuenta. Mantén tu historial claro y organizado."
        action={
          <button className="primary-btn desktop-action" onClick={onAdd}>
            <Icon name="plus" /> Nuevo ingreso
          </button>
        }
      />
      <div className="toolbar">
        <div>
          <p className="section-kicker">REGISTRO MENSUAL</p>
          <h2>{monthLabel(selectedMonth)}</h2>
        </div>
        <SelectMonth value={selectedMonth} onChange={onMonthChange} />
      </div>
      <div className="week-tabs">
        {groups.map(([start, tx], index) => {
          const end = new Date(`${start}T12:00:00`);
          end.setDate(end.getDate() + 4);
          return (
            <button
              key={start}
              className={activeWeek === index ? "active" : ""}
              onClick={() => setSelected(index)}
            >
              <span>Semana {index + 1}</span>
              <small>
                {shortDate(start)} — {shortDate(end.toISOString().slice(0, 10))}
              </small>
              <strong>{money(tx.reduce((s, t) => s + t.amount, 0))}</strong>
            </button>
          );
        })}
      </div>
      {!groups.length && (
        <Card className="empty-state">
          <Icon name="calendar" size={28} />
          <h3>Aún no hay ingresos en {monthLabel(selectedMonth)}</h3>
          <p>Agrega el primer movimiento de este mes para comenzar.</p>
          <button className="primary-btn" onClick={onAdd}>
            <Icon name="plus" /> Nuevo ingreso
          </button>
        </Card>
      )}
      {!!groups.length && (
        <div className="income-layout">
          <Card className="records-card">
            <div className="card-heading">
              <div>
                <span>SEMANA {activeWeek + 1}</span>
                <h3>
                  {groups[activeWeek]
                    ? `${longDate(groups[activeWeek][0])}`
                    : "Sin movimientos"}
                </h3>
              </div>
              <div className="weekly-total">
                <small>Total semanal</small>
                <strong>{money(selectedTotal)}</strong>
              </div>
            </div>
            <TransactionTable
              transactions={selectedTx}
              canManage={canManage}
              onEdit={onEdit}
              onDelete={onDelete}
            />
            <p className="table-note">
              Los domingos y lunes son días libres. Los registros se agrupan
              automáticamente según su fecha.
            </p>
          </Card>
          <Card className="weekly-summary">
            <div className="card-heading">
              <div>
                <span>RESUMEN</span>
                <h3>Por método</h3>
              </div>
              <span className="transaction-count">
                {selectedTx.length} pagos
              </span>
            </div>
            <div className="summary-list">
              {selectedByMethod.map(({ method, amount }) => (
                <div key={method}>
                  <span>
                    <i
                      style={{
                        background: colors[method] || colorForMethod(method),
                      }}
                    />
                    {method}
                  </span>
                  <b>{money(amount)}</b>
                </div>
              ))}
            </div>
            <div className="summary-total">
              <span>Total semanal</span>
              <strong>{money(selectedTotal)}</strong>
            </div>
            <button className="secondary-btn full" onClick={onAdd}>
              <Icon name="plus" /> Agregar otro ingreso
            </button>
          </Card>
        </div>
      )}
    </>
  );
}
