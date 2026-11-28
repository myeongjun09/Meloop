// 서버 시작 파일: node server/app.js (또는 npm start)
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const express = require("express");
const logRoutes = require("./routes/logRoutes");

const app = express();

app.use(express.json());                 // 화면이 보낸 JSON을 읽을 수 있게 함
app.use("/api", logRoutes);              // /api/... 주소는 DB 처리
app.use(express.static(path.join(__dirname, "..", "public")));   // public 폴더의 화면 제공

const PORT = process.env.PORT || 3000;
app.listen(PORT, function () {
  console.log("Meloop 서버가 켜졌어요: http://localhost:" + PORT);
});
