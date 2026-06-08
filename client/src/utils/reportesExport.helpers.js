import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import ExcelJS from "exceljs";

function formatFileName(value) {
  return String(value || "reporte")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getFechaActual() {
  return new Date().toLocaleString("es-SV", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getPeriodoTexto(filters = {}) {
  if (filters.fechaInicio && filters.fechaFin) {
    return `${filters.fechaInicio} al ${filters.fechaFin}`;
  }

  if (filters.fechaInicio) {
    return `Desde ${filters.fechaInicio}`;
  }

  if (filters.fechaFin) {
    return `Hasta ${filters.fechaFin}`;
  }

  return "Todos los registros";
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

export function exportReporteToPdf({ report, filters = {}, rol = "" }) {
  if (!report) return;

  const doc = new jsPDF({
    orientation: "landscape",
    unit: "pt",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 40;

  const title = report.title || "Reporte";
  const subtitle = report.subtitle || "";
  const fileName = `${formatFileName(title)}.pdf`;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(title, marginX, 42);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(subtitle, marginX, 60);

  doc.setFontSize(9);
  doc.text(`Generado: ${getFechaActual()}`, marginX, 78);
  doc.text(`Periodo: ${getPeriodoTexto(filters)}`, marginX, 94);

  if (rol) {
    doc.text(`Rol: ${rol}`, pageWidth - marginX, 78, {
      align: "right",
    });
  }

  let currentY = 122;

  if (Array.isArray(report.indicators) && report.indicators.length > 0) {
    const indicatorRows = report.indicators.map((indicator) => [
      indicator.label,
      String(indicator.value),
    ]);

    autoTable(doc, {
      startY: currentY,
      head: [["Indicador", "Valor"]],
      body: indicatorRows,
      theme: "grid",
      styles: {
        fontSize: 9,
        cellPadding: 6,
      },
      headStyles: {
        fillColor: [15, 107, 61],
        textColor: 255,
        fontStyle: "bold",
      },
      margin: {
        left: marginX,
        right: marginX,
      },
    });

    currentY = doc.lastAutoTable.finalY + 20;
  }

  autoTable(doc, {
    startY: currentY,
    head: [report.columns || []],
    body: report.rows || [],
    theme: "striped",
    styles: {
      fontSize: 8,
      cellPadding: 6,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: [15, 107, 61],
      textColor: 255,
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [248, 252, 250],
    },
    margin: {
      left: marginX,
      right: marginX,
    },
  });

  doc.save(fileName);
}

function setCellBorder(cell) {
  cell.border = {
    top: { style: "thin", color: { argb: "D8E5DF" } },
    left: { style: "thin", color: { argb: "D8E5DF" } },
    bottom: { style: "thin", color: { argb: "D8E5DF" } },
    right: { style: "thin", color: { argb: "D8E5DF" } },
  };
}

function setTitleStyle(cell) {
  cell.font = {
    bold: true,
    size: 18,
    color: { argb: "FFFFFF" },
  };

  cell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "0F6B3D" },
  };

  cell.alignment = {
    vertical: "middle",
    horizontal: "center",
  };
}

function setSubtitleStyle(cell) {
  cell.font = {
    italic: true,
    size: 11,
    color: { argb: "52635E" },
  };

  cell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "F8FCFA" },
  };

  cell.alignment = {
    vertical: "middle",
    horizontal: "center",
    wrapText: true,
  };
}

function setSectionTitleStyle(cell) {
  cell.font = {
    bold: true,
    size: 13,
    color: { argb: "163832" },
  };

  cell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "E9F5F1" },
  };

  cell.alignment = {
    vertical: "middle",
    horizontal: "left",
  };

  setCellBorder(cell);
}

function setHeaderCellStyle(cell) {
  cell.font = {
    bold: true,
    color: { argb: "FFFFFF" },
  };

  cell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "0F6B3D" },
  };

  cell.alignment = {
    vertical: "middle",
    horizontal: "center",
    wrapText: true,
  };

  setCellBorder(cell);
}

function setLabelCellStyle(cell) {
  cell.font = {
    bold: true,
    color: { argb: "163832" },
  };

  cell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "E9F5F1" },
  };

  cell.alignment = {
    vertical: "middle",
    horizontal: "left",
    wrapText: true,
  };

  setCellBorder(cell);
}

function setValueCellStyle(cell) {
  cell.font = {
    color: { argb: "163832" },
  };

  cell.alignment = {
    vertical: "middle",
    horizontal: "left",
    wrapText: true,
  };

  setCellBorder(cell);
}

function getExcelColumnLetter(columnNumber) {
  let letter = "";
  let number = columnNumber;

  while (number > 0) {
    const remainder = (number - 1) % 26;
    letter = String.fromCharCode(65 + remainder) + letter;
    number = Math.floor((number - 1) / 26);
  }

  return letter;
}

function applyTitleSection(worksheet, title, subtitle, lastColumnLetter) {
  worksheet.mergeCells(`A1:${lastColumnLetter}1`);
  const titleCell = worksheet.getCell("A1");

  titleCell.value = title;
  setTitleStyle(titleCell);
  worksheet.getRow(1).height = 30;

  worksheet.mergeCells(`A2:${lastColumnLetter}2`);
  const subtitleCell = worksheet.getCell("A2");

  subtitleCell.value = subtitle || "Reporte generado desde IncuBase";
  setSubtitleStyle(subtitleCell);
  worksheet.getRow(2).height = 22;
}

function addMetadataSection(
  worksheet,
  { report, filters, rol },
  lastColumnLetter,
) {
  const metadata = [
    ["Generado", getFechaActual()],
    ["Periodo", getPeriodoTexto(filters)],
    ["Rol", rol || "No especificado"],
  ];

  metadata.forEach(([label, value], index) => {
    const rowNumber = 4 + index;
    const row = worksheet.getRow(rowNumber);

    row.getCell(1).value = label;
    row.getCell(2).value = value;

    setLabelCellStyle(row.getCell(1));
    setValueCellStyle(row.getCell(2));

    row.height = 21;
  });

  if (lastColumnLetter >= "D") {
    worksheet.mergeCells(`D4:${lastColumnLetter}6`);
    const descriptionCell = worksheet.getCell("D4");

    descriptionCell.value = report.subtitle || "Resumen del reporte generado.";
    descriptionCell.font = {
      italic: true,
      color: { argb: "52635E" },
    };
    descriptionCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "F8FCFA" },
    };
    descriptionCell.alignment = {
      vertical: "middle",
      horizontal: "center",
      wrapText: true,
    };

    setCellBorder(descriptionCell);
  }
}

function addIndicatorsSection(worksheet, indicators = [], lastColumnLetter) {
  const startRow = 8;

  worksheet.mergeCells(`A${startRow}:${lastColumnLetter}${startRow}`);
  const titleCell = worksheet.getCell(`A${startRow}`);

  titleCell.value = "Indicadores principales";
  setSectionTitleStyle(titleCell);

  worksheet.getRow(startRow).height = 22;

  const headerRow = worksheet.getRow(startRow + 1);

  headerRow.getCell(1).value = "Indicador";
  headerRow.getCell(2).value = "Valor";

  setHeaderCellStyle(headerRow.getCell(1));
  setHeaderCellStyle(headerRow.getCell(2));

  indicators.forEach((indicator, index) => {
    const row = worksheet.getRow(startRow + 2 + index);

    row.getCell(1).value = indicator.label;
    row.getCell(2).value = indicator.value;

    setLabelCellStyle(row.getCell(1));
    setValueCellStyle(row.getCell(2));

    row.height = 21;
  });

  return startRow + indicators.length + 3;
}

function addDataTable(worksheet, report, startRow, lastColumnLetter) {
  worksheet.mergeCells(`A${startRow}:${lastColumnLetter}${startRow}`);
  const titleCell = worksheet.getCell(`A${startRow}`);

  titleCell.value = "Detalle del reporte";
  setSectionTitleStyle(titleCell);

  worksheet.getRow(startRow).height = 22;

  const headerRowNumber = startRow + 1;
  const headerRow = worksheet.getRow(headerRowNumber);

  const columns = Array.isArray(report.columns) ? report.columns : [];
  const rows = Array.isArray(report.rows) ? report.rows : [];

  columns.forEach((column, index) => {
    const cell = headerRow.getCell(index + 1);

    cell.value = column;
    setHeaderCellStyle(cell);
  });

  rows.forEach((rowData, rowIndex) => {
    const row = worksheet.getRow(headerRowNumber + 1 + rowIndex);

    rowData.forEach((cellValue, cellIndex) => {
      const cell = row.getCell(cellIndex + 1);

      cell.value = cellValue;
      cell.alignment = {
        vertical: "middle",
        horizontal: "left",
        wrapText: true,
      };

      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: {
          argb: rowIndex % 2 === 0 ? "FFFFFF" : "F8FCFA",
        },
      };

      setCellBorder(cell);
    });

    row.height = 23;
  });

  if (columns.length > 0) {
    worksheet.autoFilter = {
      from: {
        row: headerRowNumber,
        column: 1,
      },
      to: {
        row: headerRowNumber,
        column: columns.length,
      },
    };
  }

  // Importante:
  // No congelamos hasta headerRowNumber porque en pantallas pequeñas
  // eso bloquea demasiadas filas y no deja ver bien la tabla.
  worksheet.views = [
    {
      state: "normal",
      showGridLines: false,
    },
  ];
}

function autoSizeColumns(worksheet) {
  worksheet.columns.forEach((column) => {
    let maxLength = 12;

    column.eachCell({ includeEmpty: true }, (cell) => {
      const value = cell.value ? String(cell.value) : "";
      maxLength = Math.max(maxLength, value.length);
    });

    column.width = Math.min(Math.max(maxLength + 3, 13), 32);
  });
}

function applyBetterColumnWidths(worksheet, columns = []) {
  columns.forEach((columnName, index) => {
    const column = worksheet.getColumn(index + 1);
    const normalized = String(columnName || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    if (
      normalized.includes("observacion") ||
      normalized.includes("ubicacion") ||
      normalized.includes("descripcion")
    ) {
      column.width = 34;
      return;
    }

    if (
      normalized.includes("periodo") ||
      normalized.includes("fecha") ||
      normalized.includes("tendencia")
    ) {
      column.width = 22;
      return;
    }

    if (
      normalized.includes("indicador") ||
      normalized.includes("corral") ||
      normalized.includes("estado") ||
      normalized.includes("tipo")
    ) {
      column.width = 24;
      return;
    }

    column.width = Math.min(Math.max(column.width || 14, 14), 28);
  });
}

function applyWorksheetBaseStyles(worksheet) {
  worksheet.properties.defaultRowHeight = 21;

  worksheet.eachRow((row) => {
    row.eachCell((cell) => {
      cell.font = {
        name: "Calibri",
        ...(cell.font || {}),
      };
    });
  });
}

export async function exportReporteToExcel({ report, filters = {}, rol = "" }) {
  if (!report) return;

  const title = report.title || "Reporte";
  const fileName = `${formatFileName(title)}.xlsx`;

  const columns = Array.isArray(report.columns) ? report.columns : [];
  const totalColumns = Math.max(columns.length, 5);
  const lastColumnLetter = getExcelColumnLetter(totalColumns);

  const workbook = new ExcelJS.Workbook();

  workbook.creator = "IncuBase";
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet("Reporte", {
    views: [
      {
        state: "normal",
        showGridLines: false,
      },
    ],
  });

  applyTitleSection(worksheet, title, report.subtitle, lastColumnLetter);
  addMetadataSection(worksheet, { report, filters, rol }, lastColumnLetter);

  const nextSectionRow = addIndicatorsSection(
    worksheet,
    report.indicators || [],
    lastColumnLetter,
  );

  addDataTable(worksheet, report, nextSectionRow, lastColumnLetter);
  autoSizeColumns(worksheet);
  applyBetterColumnWidths(worksheet, columns);
  applyWorksheetBaseStyles(worksheet);

  worksheet.pageSetup = {
    orientation: "landscape",
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    margins: {
      left: 0.3,
      right: 0.3,
      top: 0.5,
      bottom: 0.5,
      header: 0.2,
      footer: 0.2,
    },
  };

  worksheet.pageLayout = {
    orientation: "landscape",
  };

  const buffer = await workbook.xlsx.writeBuffer();

  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  downloadBlob(blob, fileName);
}
