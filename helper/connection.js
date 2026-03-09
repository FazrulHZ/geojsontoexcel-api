require("dotenv").config();
var mysql = require("mysql2");

var connection = mysql.createPool({
  host:process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  connectionLimit: 10,
});

connection.getConnection((err, connection) => {
  if (err) {
    console.error("❌ Gagal koneksi ke database!");
    return;
  }

  console.log("✅ Koneksi ke database berhasil!");
  connection.release(); // penting: kembalikan ke pool
});

module.exports = connection;
