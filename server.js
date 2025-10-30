const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Подключение к MySQL
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
});

db.connect((err) => {
  if (err) {
    console.error("❌ Ошибка подключения к базе данных:", err);
    return;
  }
  console.log("✅ Подключено к базе данных!");
});

// Вызов универсальной хранимой процедуры
app.post("/api/db", (req, res) => {
  const { action_type, id, name, country, ranking } = req.body;

  db.query(
    "CALL sp_manage_data(?, ?, ?, ?, ?)",
    [action_type, id || null, name || null, country || null, ranking || null],
    (err, results) => {
      if (err) {
        console.error("Ошибка выполнения процедуры:", err);
        return res.status(500).json({ error: err.message });
      }
      if (action_type.startsWith("SELECT")) {
        res.json(results[0]);
      } else {
        res.json({ success: true });
      }
    }
  );
});

// Запуск сервера
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Сервер запущен на порту ${PORT}`));
