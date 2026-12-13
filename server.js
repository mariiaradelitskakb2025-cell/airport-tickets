import db from './db.js';
import express from 'express';

const app = express();

app.use(express.json());
app.use(express.static('public'));

app.get('/api/flights', (req, res) => {
  const items = db.prepare('SELECT * FROM flights').all();
  res.json(items);
});

/*app.get('/api/search', (req, res) => {
  const q = req.query.q || '';
  const sql = "SELECT * FROM flights WHERE destination LIKE '%" + q + "%'";
  console.log('SQL:', sql);
  const items = db.prepare(sql).all();
  res.json(items);
}); *///атака http://localhost:3000/api/search?q=' OR 1=1 --

app.get('/api/search', (req, res) => {
  const q = req.query.q || '';
  const items = db
    .prepare('SELECT * FROM flights WHERE destination LIKE ?')
    .all('%' + q + '%');
  res.json(items);
}); //виправлення

app.post('/api/flights', (req, res) => {
  const { flight_number, destination, departure_time, seats, price, available } = req.body;

  if (!flight_number || flight_number.trim() === '' || flight_number.length > 50) {
    return res.status(400).json({ error: "Номер рейсу обов'язковий (до 50 символів)" });
  }
  if (!destination || destination.trim() === '' || destination.length > 100) {
    return res.status(400).json({ error: "Пункт призначення обов'язковий (до 100 символів)" });
  }
  if (/[<>]/.test(flight_number) || /[<>]/.test(destination)) {
    return res.status(400).json({ error: 'Текстові поля не можуть містити символи < і >' });
  }

  const result = db.prepare(`
    INSERT INTO flights (flight_number, destination, departure_time, seats, price, available)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    flight_number.trim(),
    destination.trim(),
    departure_time ?? '',
    Number(seats) || 0,
    Number(price) || 0,
    available ? 1 : 0
  );

  const created = db
    .prepare('SELECT * FROM flights WHERE id = ?')
    .get(result.lastInsertRowid);

  res.status(201).json(created);
});

app.delete('/api/flights/:id', (req, res) => {
  const result = db
    .prepare('DELETE FROM flights WHERE id = ?')
    .run(Number(req.params.id));

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Запис не знайдено' });
  }

  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Сервер працює на порту ${PORT}`);
});