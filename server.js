const express = require('express');
const path = require('path');
const orders = require('./data/orders');
const { streamOrderPdf } = require('./services/pdfService');
const { streamOrdersExcel } = require('./services/excelService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

function filteredOrders(status) {
  return status ? orders.filter(order => order.status === status) : orders;
}

app.get('/api/orders/export/xlsx', async (req, res) => {
  const selected = filteredOrders(req.query.status);
  if (!selected.length) return res.status(404).json({ error: 'Заказы не найдены' });
  try {
    await streamOrdersExcel(selected, res);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.status(500).json({ error: 'Не удалось сформировать Excel' });
    else res.end();
  }
});

app.get('/api/orders', (req, res) => {
  res.json(filteredOrders(req.query.status));
});

app.get('/api/orders/:id/pdf', async (req, res) => {
  const order = orders.find(item => String(item.id) === req.params.id);
  if (!order) return res.status(404).json({ error: 'Заказ не найден' });

  const disposition = req.query.download === '1' ? 'attachment' : 'inline';
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `${disposition}; filename="order-${order.number}.pdf"`);

  try {
    await streamOrderPdf(order, `${req.protocol}://${req.get('host')}/api/orders/${order.id}`, res);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.status(500).json({ error: error.message });
    else res.end();
  }
});

app.get('/api/orders/:id', (req, res) => {
  const order = orders.find(item => String(item.id) === req.params.id);
  if (!order) return res.status(404).json({ error: 'Заказ не найден' });
  res.json(order);
});

app.listen(PORT, () => console.log(`Сервер запущен: http://localhost:${PORT}`));
