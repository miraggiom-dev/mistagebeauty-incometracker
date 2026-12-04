import { useContext, useState, type FormEvent } from "react";
import { Icon } from "../ui/Icon";
import { CalendarPicker, CustomSelect } from "./Controls";
import {
  PaymentMethodsContext,
  localDateKey,
  type PaymentMethod,
  type Transaction,
} from "../../features/shared/model";

export function TransactionModal({
  transaction,
  onClose,
  onSave,
}: {
  transaction?: Transaction | null;
  onClose: () => void;
  onSave: (t: Omit<Transaction, "id"> & { id?: string }) => void;
}) {
  const { methods, activeMethods } = useContext(PaymentMethodsContext);
  const [date, setDate] = useState(transaction?.date || localDateKey());
  const [amount, setAmount] = useState(transaction?.amount.toString() || "");
  const [method, setMethod] = useState<PaymentMethod>(
    transaction?.method || activeMethods[0] || methods[0] || "",
  );
  const availableMethods =
    transaction && !activeMethods.includes(transaction.method)
      ? [transaction.method, ...activeMethods]
      : activeMethods;
  const [note, setNote] = useState(transaction?.note || "");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    onSave({ id: transaction?.id, date, amount: Number(amount), method, note });
  };
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form className="modal" onSubmit={submit}>
        <div className="modal-header">
          <div>
            <span>MISTAGE BEAUTY</span>
            <h2>{transaction ? "Editar ingreso" : "Nuevo ingreso"}</h2>
            <p>
              {transaction
                ? "Actualiza los detalles del movimiento."
                : "Registra cada pago como un movimiento individual."}
            </p>
          </div>
          <button type="button" onClick={onClose}>
            ×
          </button>
        </div>
        <label>
          Fecha
          <CalendarPicker value={date} onChange={setDate} />
        </label>
        <label>
          Monto ($)
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            autoFocus
          />
        </label>
        <label>
          Método de pago
          <CustomSelect
            value={method}
            options={availableMethods}
            onChange={setMethod}
          />
        </label>
        <label>
          Nota <small>Opcional</small>
          <input
            placeholder="Ej. Servicio de uñas"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
        <div className="modal-actions">
          <button type="button" className="secondary-btn" onClick={onClose}>
            Cancelar
          </button>
          <button className="primary-btn" type="submit">
            {transaction ? "Guardar cambios" : "Guardar ingreso"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function ConfirmModal({
  title,
  body,
  onCancel,
  onConfirm,
}: {
  title: string;
  body: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="modal-backdrop">
      <div className="modal confirm-modal">
        <div className="confirm-icon">
          <Icon name="trash" />
        </div>
        <h2>{title}</h2>
        <p>{body}</p>
        <div className="modal-actions">
          <button className="secondary-btn" onClick={onCancel}>
            Cancelar
          </button>
          <button className="danger-btn" onClick={onConfirm}>
            Sí, continuar
          </button>
        </div>
      </div>
    </div>
  );
}
