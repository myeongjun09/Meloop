// 주소와 컨트롤러를 연결하는 파일
const express = require("express");
const controller = require("../controllers/logController");

const router = express.Router();

router.get("/options", controller.getOptions);     // 기분·상황 목록
router.get("/logs", controller.getLogs);           // 전체 기록 조회
router.post("/logs", controller.addLog);           // 기록 저장
router.delete("/logs/:id", controller.deleteLog);  // 기록 삭제

module.exports = router;
