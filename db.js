const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
});

pool.getConnection()
  .then((conn) => {
    console.log('Conexão com o banco de dados estabelecida com sucesso!');
    conn.release();
  })
  .catch((err) => {
    console.error('Erro ao conectar ao banco de dados:', err.message);
  });

module.exports = pool;