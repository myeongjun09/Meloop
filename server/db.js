// MySQL 연결 설정
// 비밀번호 같은 값은 코드에 쓰지 않고 .env 파일에서 읽어옴
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const mysql = require("mysql2/promise");

// 연결을 여러 개 만들어 두고 돌려 쓰는 방식(pool)
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  charset: "utf8mb4",
  dateStrings: true,        // 날짜를 "2026-11-28 08:30:00" 글자 그대로 받음
  waitForConnections: true,
  connectionLimit: 5
});

module.exports = pool;
