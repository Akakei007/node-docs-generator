const ExcelJS = require('exceljs');

function autoFitColumns(sheet) {
  sheet.columns.forEach(column => {
    let maxLength = String(column.header || '').length;
    column.eachCell({ includeEmpty: false }, cell => {
      const value = cell.value;
      const text = value && typeof value === 'object'
        ? String(value.result ?? value.formula ?? '')
        : String(value ?? '');
      maxLength = Math.max(maxLength, text.length);
    });
    column.width = Math.min(Math.max(maxLength + 3, 12), 50);
  });
}

function styleSheet(sheet) {
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: sheet.columnCount }
  };
  const border = {
    top: { style: 'thin', color: { argb: 'FFD5DCE5' } },
    left: { style: 'thin', color: { argb: 'FFD5DCE5' } },
    bottom: { style: 'thin', color: { argb: 'FFD5DCE5' } },
    right: { style: 'thin', color: { argb: 'FFD5DCE5' } }
  };
  sheet.eachRow(row => row.eachCell(cell => { cell.border = border; }));
  const header = sheet.getRow(1);
  header.height = 24;
  header.eachCell(cell => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF263449' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  });
  autoFitColumns(sheet);
}

async function streamOrdersExcel(orders, res) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Node Docs Generator';
  workbook.created = new Date();

  const summary = workbook.addWorksheet('Сводка по заказам', { views: [{ state: 'frozen', ySplit: 1 }] });
  summary.columns = [
    { header: 'Номер', key: 'number' },
    { header: 'Дата', key: 'date' },
    { header: 'Клиент', key: 'customer' },
    { header: 'Статус', key: 'status' },
    { header: 'Позиций', key: 'count' },
    { header: 'Итоговая сумма', key: 'total' }
  ];
  orders.forEach((order, i) => {
    const row = summary.addRow({
      number: order.number, date: order.date, customer: order.customer.name,
      status: order.status, count: order.items.length,
      total: { formula: `SUM('Детализация позиций'!E${2 + orders.slice(0, i).reduce((n, o) => n + o.items.length, 0)}:E${1 + orders.slice(0, i + 1).reduce((n, o) => n + o.items.length, 0)})` }
    });
    row.getCell(6).numFmt = '#,##0.00 "₽"';
  });
  const sumRow = summary.addRow({
    number: 'Итого',
    count: { formula: `COUNTA(A2:A${orders.length + 1})` },
    total: { formula: `SUM(F2:F${orders.length + 1})` }
  });
  sumRow.font = { bold: true };
  summary.getColumn(6).numFmt = '#,##0.00 "₽"';

  const detail = workbook.addWorksheet('Детализация позиций', { views: [{ state: 'frozen', ySplit: 1 }] });
  detail.columns = [
    { header: '№ заказа', key: 'number' },
    { header: 'Позиция', key: 'title' },
    { header: 'Кол-во', key: 'qty' },
    { header: 'Цена', key: 'price' },
    { header: 'Сумма', key: 'total' },
    { header: 'Клиент', key: 'customer' }
  ];
  orders.forEach(order => order.items.forEach(item => {
    const rowIndex = detail.rowCount + 1;
    detail.addRow({
      number: order.number, title: item.title,
      qty: Number(item.qty), price: Number(item.price),
      total: { formula: `C${rowIndex}*D${rowIndex}` },
      customer: order.customer.name
    });
  }));
  const detailTotalRow = detail.addRow({
    title: 'Итого',
    total: { formula: `SUM(E2:E${detail.rowCount})` }
  });
  detailTotalRow.font = { bold: true };
  detail.getColumn(4).numFmt = '#,##0.00 "₽"';
  detail.getColumn(5).numFmt = '#,##0.00 "₽"';

  [summary, detail].forEach(styleSheet);
  // Стили для итоговых строк после применения общего оформления
  [sumRow, detailTotalRow].forEach(row => row.eachCell(cell => { cell.font = { bold: true }; }));

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="orders-report.xlsx"');
  await workbook.xlsx.write(res);
  res.end();
}

module.exports = { streamOrdersExcel, autoFitColumns };
