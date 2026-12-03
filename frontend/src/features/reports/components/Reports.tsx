import { useContext, useMemo, useState } from "react";
import { Card } from "../../../components/ui/Card";
import { Icon } from "../../../components/ui/Icon";
import { PageHeader } from "../../../components/layout";
import { SelectMonth } from "../../../components/shared/Controls";
import { buildReportData, buildReportSummary, type ReportType } from "../../../application/reports/reportCalculations";
import { exportReportExcel, exportReportPdf } from "../../../infrastructure/reports/reportExport";
import { PaymentMethodsContext, money, type BusinessProfile, type Transaction } from "../../shared/model";

const reportTypes: ReportType[] = ["Semanal", "Mensual", "Anual", "Comparación", "Métodos de pago"];

export function Reports({
  transactions,
  selectedMonth,
  onMonthChange,
  profile,
}: {
  transactions: Transaction[];
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  profile: BusinessProfile;
}) {
  const { methods } = useContext(PaymentMethodsContext);
  const [type, setType] = useState<ReportType>("Mensual");
  const [formatMessage, setFormatMessage] = useState("");

  const reportData = useMemo(
    () => buildReportData(transactions, selectedMonth, type, methods),
    [transactions, selectedMonth, type, methods],
  );
  const summary = useMemo(() => buildReportSummary(reportData, money), [reportData]);
  const exportData = { ...reportData, summary, profile };

  const handlePdfExport = async () => {
    try {
      await exportReportPdf(exportData);
      setFormatMessage("Informe PDF descargado correctamente.");
    } catch (error) {
      console.error("Error al generar el informe PDF:", error);
      setFormatMessage("No se pudo generar el PDF. Inténtalo nuevamente.");
    }
  };

  const handleExcelExport = () => {
    try {
      exportReportExcel(exportData);
      setFormatMessage("Informe Excel descargado correctamente.");
    } catch (error) {
      console.error("Error al generar el informe Excel:", error);
      setFormatMessage("No se pudo generar el Excel. Inténtalo nuevamente.");
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="DOCUMENTOS Y EXPORTACIÓN"
        title="Informes"
        subtitle="Convierte tus ingresos en información lista para compartir."
      />
      <div className="report-layout">
        <Card className="report-controls">
          <span className="section-kicker">TIPO DE INFORME</span>
          <h3>¿Qué deseas consultar?</h3>
          <div className="report-types">
            {reportTypes.map((item) => (
              <button key={item} className={type === item ? "active" : ""} onClick={() => setType(item)}>
                <span>
                  <Icon name={item === "Métodos de pago" ? "wallet" : item === "Comparación" ? "chart" : "file"} />
                  {item}
                </span>
                {type === item && <Icon name="check" size={16} />}
              </button>
            ))}
          </div>
          <label>Período</label>
          <SelectMonth value={selectedMonth} onChange={onMonthChange} />
          <div className="report-scope">
            <span>CONTENIDO DEL INFORME</span>
            <strong>{reportData.periodLabel}</strong>
            <p>
              {type === "Comparación"
                ? `${reportData.monthlyTransactions.length} movimientos actuales frente a ${reportData.previousTransactions.length} del mes anterior.`
                : type === "Métodos de pago"
                  ? `Distribución de ${reportData.reportTransactions.length} movimientos entre ${reportData.methodTotals.filter((item) => item.amount > 0).length} métodos utilizados.`
                  : `${reportData.reportTransactions.length} movimientos · ${reportData.activeDays} días con actividad · ${money(reportData.reportTotal)} en ingresos.`}
            </p>
          </div>
          <div className="export-actions">
            <button className="secondary-btn" onClick={handlePdfExport}>
              <Icon name="download" /> Exportar PDF
            </button>
            <button className="primary-btn" onClick={handleExcelExport}>
              <Icon name="download" /> Exportar Excel
            </button>
          </div>
          {formatMessage && (
            <div className="toast-inline" role="status" aria-live="polite">
              <Icon name={formatMessage.startsWith("No se pudo") ? "alert-circle" : "check"} size={15} />
              {formatMessage}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
