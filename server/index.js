const express = require('express')
const cors = require('cors')
const { Pool } = require('pg')

const app = express()
const PORT = 3000

// Middleware
app.use(cors())
app.use(express.json())

// PostgreSQL connection
const pool = new Pool({
  user: 'your_username',
  host: 'localhost',
  database: 'tattoo_alena_db',
  password: 'your_password',
  port: 5432,
})

// Создание таблиц (если не существуют)
async function createTables() {
  try {
    // Таблица услуг
    await pool.query(`
      CREATE TABLE IF NOT EXISTS services (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL
      )
    `)

    // Таблица записей
    await pool.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id SERIAL PRIMARY KEY,
        datetime TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Добавление тестовых услуг
    const servicesCount = await pool.query('SELECT COUNT(*) FROM services')
    if (parseInt(servicesCount.rows[0].count) === 0) {
      await pool.query(`
        INSERT INTO services (name, description, price) VALUES
        ('Перманентный макияж бровей', 'Коррекция и оформление бровей', 5000),
        ('Губы', 'Перманентный макияж губ', 6000),
        ('Веки', 'Стрелки и межресничное пространство', 5500),
        ('Коррекция', 'Коррекция предыдущей работы', 3000)
      `)
    }

    console.log('Таблицы созданы успешно')
  } catch (error) {
    console.error('Ошибка создания таблиц:', error)
  }
}

createTables()

// Routes
app.get('/api/services', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM services ORDER BY id')
    res.json(result.rows)
  } catch (error) {
    console.error('Ошибка получения услуг:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

app.post('/api/appointments', async (req, res) => {
  try {
    const { datetime } = req.body
    const result = await pool.query(
      'INSERT INTO appointments (datetime) VALUES ($1) RETURNING *',
      [datetime]
    )
    res.json(result.rows[0])
  } catch (error) {
    console.error('Ошибка создания записи:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

app.get('/api/appointments', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM appointments ORDER BY datetime')
    res.json(result.rows)
  } catch (error) {
    console.error('Ошибка получения записей:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`)
})