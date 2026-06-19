"use client";

import { useState, useEffect, useCallback } from "react";

type ProteccionRow = {
  id: string;
  nombre: string;
  amperaje: number;
  cantidad: number;
  imagen?: string;
};

// Componente de fila con estado local para el nombre
const ProteccionRowItem = ({
  row,
  esDC,
  onUpdate,
  onDelete,
  onImageUpload,
  onPaste,
}: {
  row: ProteccionRow;
  esDC: boolean;
  onUpdate: (id: string, field: keyof ProteccionRow, value: any) => void;
  onDelete: (id: string) => void;
  onImageUpload: (id: string, file: File) => void;
  onPaste: (e: React.ClipboardEvent, id: string) => void;
}) => {
  const [localNombre, setLocalNombre] = useState(row.nombre);

  // Sincronizar si el nombre cambia externamente (carga inicial, borrado, etc.)
  useEffect(() => {
    setLocalNombre(row.nombre);
  }, [row.nombre]);

  const mostrarSubtexto = esDC && (localNombre === "Supresor DC" || localNombre === "Fusible DC");

  const handleNombreBlur = () => {
    if (localNombre !== row.nombre) {
      onUpdate(row.id, "nombre", localNombre);
    }
  };

  return (
    <tr>
      <td style={styles.td}>
        <div style={styles.imageCell} onPaste={(e) => onPaste(e, row.id)}>
          {row.imagen ? (
            <img src={row.imagen} alt={localNombre} style={styles.thumbnail} />
          ) : (
            <div style={styles.imagePlaceholder}>Sin imagen</div>
          )}
          <label style={styles.uploadLabel}>
            Subir
            <input
              type="file"
              accept="image/*"
              style={styles.fileInput}
              onChange={(e) => {
                if (e.target.files?.[0]) onImageUpload(row.id, e.target.files[0]);
              }}
            />
          </label>
        </div>
      </td>
      <td style={styles.td}>
        <input
          type="text"
          value={localNombre}
          onChange={(e) => setLocalNombre(e.target.value)}
          onBlur={handleNombreBlur}
          onKeyDown={(e) => e.key === "Enter" && handleNombreBlur()}
          style={styles.inputText}
          autoComplete="off"
        />
        {mostrarSubtexto && <div style={styles.subtexto}>por string</div>}
      </td>
      <td style={styles.td}>
        <input
          type="number"
          min="0"
          step="1"
          value={row.amperaje}
          onChange={(e) => onUpdate(row.id, "amperaje", parseInt(e.target.value) || 0)}
          style={styles.inputNumber}
        />
      </td>
      <td style={styles.td}>
        <input
          type="number"
          min="0"
          step="1"
          value={row.cantidad}
          onChange={(e) => onUpdate(row.id, "cantidad", parseInt(e.target.value) || 0)}
          style={styles.inputNumber}
        />
      </td>
      <td style={styles.td}>
        <button onClick={() => onDelete(row.id)} style={styles.deleteBtn}>
          ❌
        </button>
      </td>
    </tr>
  );
};

// Componente de tabla con callbacks estabilizados
function TablaProtecciones({
  titulo,
  rows,
  setRows,
  esDC = false,
}: {
  titulo: string;
  rows: ProteccionRow[];
  setRows: React.Dispatch<React.SetStateAction<ProteccionRow[]>>;
  esDC?: boolean;
}) {
  const agregarFila = useCallback(() => {
    setRows((prev) => [
      ...prev,
      { id: crypto.randomUUID(), nombre: "Nueva protección", amperaje: 10, cantidad: 1, imagen: "" },
    ]);
  }, [setRows]);

  const onDelete = useCallback(
    (id: string) => {
      setRows((prev) => prev.filter((row) => row.id !== id));
    },
    [setRows]
  );

  const onUpdate = useCallback(
    (id: string, field: keyof ProteccionRow, value: any) => {
      setRows((prev) => prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
    },
    [setRows]
  );

  const onImageUpload = useCallback(
    (id: string, file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setRows((prev) =>
          prev.map((row) => (row.id === id ? { ...row, imagen: reader.result as string } : row))
        );
      };
      reader.readAsDataURL(file);
    },
    [setRows]
  );

  const onPaste = useCallback(
    (e: React.ClipboardEvent, id: string) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            const reader = new FileReader();
            reader.onloadend = () => {
              setRows((prev) =>
                prev.map((row) => (row.id === id ? { ...row, imagen: reader.result as string } : row))
              );
            };
            reader.readAsDataURL(blob);
            e.preventDefault();
            break;
          }
        }
      }
    },
    [setRows]
  );

  return (
    <div style={styles.tableContainer}>
      <h3 style={styles.tableTitle}>{titulo}</h3>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Imagen</th>
            <th style={styles.th}>Protección</th>
            <th style={styles.th}>Amperaje (A)</th>
            <th style={styles.th}>Cantidad</th>
            <th style={styles.th}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <ProteccionRowItem
              key={row.id}
              row={row}
              esDC={esDC}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onImageUpload={onImageUpload}
              onPaste={onPaste}
            />
          ))}
        </tbody>
      </table>
      <button onClick={agregarFila} style={styles.addBtn}>
        + Agregar protección
      </button>
    </div>
  );
}

// Componente principal
export default function ProteccionesPage() {
  const [nombreProyecto, setNombreProyecto] = useState("Mi Sistema Fotovoltaico");
  const [logoEmpresa, setLogoEmpresa] = useState<string>("");

  const [dcRows, setDcRows] = useState<ProteccionRow[]>([
    { id: crypto.randomUUID(), nombre: "Breaker DC", amperaje: 32, cantidad: 1, imagen: "" },
    { id: crypto.randomUUID(), nombre: "Supresor DC", amperaje: 20, cantidad: 1, imagen: "" },
    { id: crypto.randomUUID(), nombre: "Fusible DC", amperaje: 15, cantidad: 2, imagen: "" },
  ]);

  const [acRows, setAcRows] = useState<ProteccionRow[]>([
    { id: crypto.randomUUID(), nombre: "Breaker AC", amperaje: 40, cantidad: 1, imagen: "" },
    { id: crypto.randomUUID(), nombre: "Supresor AC", amperaje: 20, cantidad: 1, imagen: "" },
    { id: crypto.randomUUID(), nombre: "Fusible AC", amperaje: 15, cantidad: 2, imagen: "" },
  ]);

  // Carga inicial desde localStorage
  useEffect(() => {
    const savedLogo = localStorage.getItem("protecciones_logo");
    const savedNombre = localStorage.getItem("protecciones_nombreProyecto");
    const savedDC = localStorage.getItem("proteccionesDC");
    const savedAC = localStorage.getItem("proteccionesAC");
    if (savedLogo) setLogoEmpresa(savedLogo);
    if (savedNombre) setNombreProyecto(savedNombre);
    if (savedDC) setDcRows(JSON.parse(savedDC));
    if (savedAC) setAcRows(JSON.parse(savedAC));
  }, []);

  // Persistencia automática
  useEffect(() => {
    localStorage.setItem("protecciones_logo", logoEmpresa);
  }, [logoEmpresa]);
  useEffect(() => {
    localStorage.setItem("protecciones_nombreProyecto", nombreProyecto);
  }, [nombreProyecto]);
  useEffect(() => {
    localStorage.setItem("proteccionesDC", JSON.stringify(dcRows));
  }, [dcRows]);
  useEffect(() => {
    localStorage.setItem("proteccionesAC", JSON.stringify(acRows));
  }, [acRows]);

  const handleLogoUpload = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => setLogoEmpresa(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleLogoPaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image") !== -1) {
        const blob = items[i].getAsFile();
        if (blob) {
          const reader = new FileReader();
          reader.onloadend = () => setLogoEmpresa(reader.result as string);
          reader.readAsDataURL(blob);
          e.preventDefault();
          break;
        }
      }
    }
  };

  const imprimir = () => window.print();

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div style={styles.leftGroup}>
          <div
            style={styles.logoOval}
            onPaste={handleLogoPaste}
            onClick={() => document.getElementById("logo-input")?.click()}
            title="Haz clic o pega (Ctrl+V) para subir el logo de tu empresa"
          >
            {logoEmpresa ? (
              <img src={logoEmpresa} alt="Logo empresa" style={styles.ovalImg} />
            ) : (
              <span style={styles.ovalPlaceholder}>🏢</span>
            )}
            <input
              id="logo-input"
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => {
                if (e.target.files?.[0]) handleLogoUpload(e.target.files[0]);
              }}
            />
          </div>
          <div style={styles.projectNameArea}>
            <label style={styles.projectLabel}>📄 Nombre del proyecto:</label>
            <input
              type="text"
              value={nombreProyecto}
              onChange={(e) => setNombreProyecto(e.target.value)}
              style={styles.projectInput}
              placeholder="Ej: Casa Hernández, Oficina Centro"
            />
          </div>
        </div>
        <button onClick={imprimir} style={styles.printBtn}>
          🖨️ Guardar como PDF / Imprimir
        </button>
      </div>
      <div id="tablas-protecciones" style={styles.twoColumns}>
        <TablaProtecciones titulo="Corriente Directa (DC)" rows={dcRows} setRows={setDcRows} esDC={true} />
        <TablaProtecciones titulo="Corriente Alterna (AC)" rows={acRows} setRows={setAcRows} esDC={false} />
      </div>
      <style jsx>{`@media print { button { display: none !important; } }`}</style>
    </div>
  );
}

// Estilos (sin cambios)
const styles: { [key: string]: React.CSSProperties } = {
  page: { minHeight: "100vh", backgroundColor: "#f0fdf4", fontFamily: "system-ui, sans-serif", padding: "24px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", marginBottom: "32px", backgroundColor: "white", padding: "16px 24px", borderRadius: "16px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" },
  leftGroup: { display: "flex", alignItems: "center", gap: "24px", flexWrap: "wrap" },
  logoOval: { width: "200px", height: "80px", borderRadius: "999px", backgroundColor: "#f1f5f9", border: "2px solid #10b981", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", overflow: "hidden", transition: "all 0.2s" },
  ovalImg: { width: "100%", height: "100%", objectFit: "contain" },
  ovalPlaceholder: { fontSize: "36px", color: "#64748b" },
  projectNameArea: { display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" },
  projectLabel: { fontWeight: "bold", color: "#065f46", fontSize: "1rem" },
  projectInput: { padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "1rem", width: "250px" },
  printBtn: { backgroundColor: "#2563eb", color: "white", border: "none", borderRadius: "10px", padding: "10px 20px", fontWeight: "bold", cursor: "pointer", fontSize: "1rem" },
  twoColumns: { display: "flex", flexDirection: "row", gap: "24px", flexWrap: "wrap", justifyContent: "center" },
  tableContainer: { flex: 1, minWidth: "450px", backgroundColor: "white", borderRadius: "20px", padding: "20px", boxShadow: "0 4px 6px -2px rgba(0,0,0,0.1)" },
  tableTitle: { fontSize: "1.4rem", fontWeight: "600", color: "#059669", marginTop: 0, marginBottom: "16px", textAlign: "center", borderBottom: "2px solid #10b981", paddingBottom: "8px" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: "14px" },
  th: { backgroundColor: "#f1f5f9", padding: "10px", textAlign: "left", borderBottom: "2px solid #10b981", color: "#065f46", fontWeight: "600" },
  td: { padding: "10px", borderBottom: "1px solid #e2e8f0", verticalAlign: "middle" },
  inputText: { width: "100%", padding: "6px 8px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" },
  inputNumber: { width: "80px", padding: "6px 8px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", textAlign: "center" },
  imageCell: { display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", minWidth: "100px" },
  thumbnail: { width: "60px", height: "60px", objectFit: "cover", borderRadius: "8px", border: "1px solid #cbd5e1" },
  imagePlaceholder: { width: "60px", height: "60px", backgroundColor: "#f1f5f9", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", color: "#64748b", border: "1px dashed #cbd5e1" },
  uploadLabel: { backgroundColor: "#10b981", color: "white", padding: "4px 8px", borderRadius: "6px", fontSize: "11px", cursor: "pointer", display: "inline-block" },
  fileInput: { display: "none" },
  deleteBtn: { backgroundColor: "#ef4444", color: "white", border: "none", borderRadius: "6px", padding: "6px 10px", cursor: "pointer", fontSize: "14px", display: "inline-flex", alignItems: "center", justifyContent: "center" },
  addBtn: { backgroundColor: "#059669", color: "white", border: "none", borderRadius: "10px", padding: "8px 16px", marginTop: "20px", cursor: "pointer", fontWeight: "bold", width: "100%" },
  subtexto: { fontSize: "11px", color: "#6b7280", marginTop: "4px", fontStyle: "italic" },
};