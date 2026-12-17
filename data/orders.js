const longTitle = 'Профессиональный комплект оборудования с дополнительными аксессуарами и расширенной гарантией';

const orders = [
  {
    id: 1,
    number: 'INV-2026-001',
    date: '2026-12-10',
    customer: { name: 'Иванов Иван Иванович', email: 'ivanov@example.com' },
    status: 'paid',
    items: [
      { title: 'Ноутбук Lenovo ThinkPad E16 Gen 2', qty: 2, price: 84990 },
      { title: 'Мышь беспроводная Logitech M650', qty: 3, price: 3290 },
      { title: 'Док-станция USB-C с поддержкой двух мониторов', qty: 1, price: 11990 }
    ]
  },
  {
    id: 2,
    number: 'INV-2026-002',
    date: '2026-12-12',
    customer: { name: 'Петрова Анна Сергеевна', email: 'anna.petrova@example.com' },
    status: 'new',
    items: Array.from({ length: 28 }, (_, i) => ({
      title: i % 3 === 0 ? `${longTitle} №${i + 1}` : [
        'Кабель USB-C, длина 2 метра',
        'Блок питания с защитой от перегрузки',
        'Комплект креплений для настольного оборудования'
      ][i % 3],
      qty: (i % 4) + 1,
      price: 450 + (i * 175)
    }))
  },
  {
    id: 3,
    number: 'INV-2026-003',
    date: '2026-12-14',
    customer: { name: 'Сидоров Максим Олегович', email: 'sidorov@example.com' },
    status: 'cancelled',
    items: [
      { title: 'Монитор 27 дюймов IPS', qty: 1, price: 24990 },
      { title: 'Кронштейн для монитора с регулировкой высоты', qty: 1, price: 4990 }
    ]
  }
];

module.exports = orders;
