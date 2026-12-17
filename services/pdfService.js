const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

const money = value => new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 2
}).format(value);

async function streamOrderPdf(order, verifyUrl, res) {
  const regular = path.join(__dirname, '..', 'fonts', 'regular.ttf');
  const bold = path.join(__dirname, '..', 'fonts', 'bold.ttf');
  if (!fs.existsSync(regular) || !fs.existsSync(bold)) {
    throw new Error('Не найдены fonts/regular.ttf и fonts/bold.ttf. Скопируйте шрифты с поддержкой кириллицы согласно README.md.');
  }

  const qrBuffer = await QRCode.toBuffer(verifyUrl, { width: 120, margin: 1 });
  const doc = new PDFDocument({ size: 'A4', margin: 42, bufferPages: true });
  doc.registerFont('Regular', regular);
  doc.registerFont('Bold', bold);
  doc.pipe(res);

  const pageWidth = doc.page.width;
  const left = 42;
  const columns = [
    { title: '№', x: left, width: 28, align: 'left' },
    { title: 'Наименование', x: left + 30, width: 250, align: 'left' },
    { title: 'Кол-во', x: left + 284, width: 48, align: 'right' },
    { title: 'Цена', x: left + 338, width: 76, align: 'right' },
    { title: 'Сумма', x: left + 420, width: 90, align: 'right' }
  ];
  const bottomLimit = () => doc.page.height - doc.page.margins.bottom - 42;
  let y;

  const drawTableHeader = () => {
    doc.font('Bold').fontSize(9).fillColor('#ffffff');
    doc.rect(left, y, pageWidth - left * 2, 24).fill('#263449');
    columns.forEach(c => doc.text(c.title, c.x + 3, y + 7, { width: c.width - 6, align: c.align, lineBreak: false }));
    y += 24;
    doc.font('Regular').fillColor('#222222');
  };

  doc.font('Bold').fontSize(18).fillColor('#172033')
    .text(`Счёт / накладная ${order.number}`, left, 42, { width: 360 });
  doc.image(qrBuffer, pageWidth - 150, 38, { width: 88, height: 88 });
  doc.font('Regular').fontSize(8).fillColor('#555555')
    .text('Проверить заказ', pageWidth - 150, 128, { width: 100, align: 'center' });

  doc.font('Regular').fontSize(10).fillColor('#222222');
  doc.text(`Дата: ${order.date}`, left, 86);
  doc.text(`Клиент: ${order.customer.name}`, left, 104);
  doc.text(`Email: ${order.customer.email}`, left, 120);
  doc.text(`Статус: ${order.status}`, left, 136);
  y = 172;
  drawTableHeader();

  let total = 0;
  order.items.forEach((item, index) => {
    const amount = Number(item.qty) * Number(item.price);
    total += amount;
    doc.font('Regular').fontSize(9);
    const titleHeight = doc.heightOfString(item.title, { width: columns[1].width - 8 });
    const rowHeight = Math.max(24, titleHeight + 10);
    if (y + rowHeight > bottomLimit()) {
      doc.addPage();
      y = doc.page.margins.top;
      drawTableHeader();
    }

    if (index % 2 === 0) {
      doc.rect(left, y, pageWidth - left * 2, rowHeight).fill('#f1f4f8');
    }
    doc.fillColor('#222222').font('Regular').fontSize(9);
    const values = [
      { text: String(index + 1), col: columns[0] },
      { text: item.title, col: columns[1] },
      { text: String(item.qty), col: columns[2] },
      { text: money(item.price), col: columns[3] },
      { text: money(amount), col: columns[4] }
    ];
    values.forEach(({ text, col }) => doc.text(text, col.x + 3, y + 5, {
      width: col.width - 6, height: rowHeight - 8, align: col.align
    }));
    doc.strokeColor('#d9dee7').moveTo(left, y + rowHeight).lineTo(pageWidth - left, y + rowHeight).stroke();
    y += rowHeight;
  });

  if (y + 48 > bottomLimit()) {
    doc.addPage();
    y = doc.page.margins.top;
  }
  doc.font('Bold').fontSize(14).fillColor('#172033')
    .text(`ИТОГО: ${money(total)}`, left, y + 16, {
      width: pageWidth - left * 2, align: 'right'
    });

  const pages = doc.bufferedPageRange();
  for (let i = pages.start; i < pages.start + pages.count; i++) {
    doc.switchToPage(i);
    doc.font('Regular').fontSize(9).fillColor('#666666').text(
      `Страница ${i + 1} из ${pages.count}`,
      left, doc.page.height - 28,
      { width: pageWidth - left * 2, align: 'center', lineBreak: false }
    );
  }
  doc.end();
}

module.exports = { streamOrderPdf };
