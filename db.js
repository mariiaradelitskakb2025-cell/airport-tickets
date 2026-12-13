import Database from 'better-sqlite3';

const db = new Database('data.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS flights (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    flight_number TEXT NOT NULL,
    destination TEXT NOT NULL,
    departure_time TEXT,
    seats INTEGER,
    price REAL,
    available INTEGER
  )
`);

const count = db.prepare('SELECT COUNT(*) AS n FROM flights').get().n;
if (count === 0) {
  const insert = db.prepare(`
    INSERT INTO flights (flight_number, destination, departure_time, seats, price, available)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insert.run('PS-101', 'Київ - Лондон', '2026-11-01T10:00', 150, 5200, 1);
  insert.run('PS-202', 'Львів - Варшава', '2026-11-02T14:30', 120, 3100, 1);
}

export default db;