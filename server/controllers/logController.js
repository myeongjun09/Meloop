// 요청을 받아서 값을 확인하고, 서비스에 넘겨서 결과를 돌려주는 파일
const logService = require("../services/logService");

// 서버에서 일어난 오류를 화면에 알려주는 함수
function sendError(res, error) {
  if (error.status) {
    return res.status(error.status).json({ message: error.message });
  }
  console.error(error);
  res.status(500).json({ message: "서버에서 오류가 났어요. MySQL이 켜져 있는지 확인해 주세요." });
}

async function getOptions(req, res) {
  try {
    res.json(await logService.getOptions());
  } catch (error) {
    sendError(res, error);
  }
}

async function getLogs(req, res) {
  try {
    res.json(await logService.getLogs());
  } catch (error) {
    sendError(res, error);
  }
}

async function addLog(req, res) {
  const body = req.body || {};
  const data = {
    title: String(body.title || "").trim(),
    artist: String(body.artist || "").trim(),
    artworkUrl: String(body.artworkUrl || "").trim(),
    mood: String(body.mood || "").trim(),
    situation: String(body.situation || "").trim(),
    listenedAt: String(body.listenedAt || "").trim()
  };

  // 값 확인 (DB 컬럼 길이와 날짜 모양)
  if (data.title === "" || data.artist === "") {
    return res.status(400).json({ message: "곡 제목과 아티스트를 입력해 주세요." });
  }
  if (data.title.length > 100 || data.artist.length > 100) {
    return res.status(400).json({ message: "곡 제목과 아티스트는 100자 이하로 입력해 주세요." });
  }
  if (data.mood === "" || data.situation === "") {
    return res.status(400).json({ message: "기분과 상황을 골라 주세요." });
  }
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(data.listenedAt)) {
    return res.status(400).json({ message: "들은 날짜·시간 모양이 올바르지 않아요." });
  }
  if (data.artworkUrl !== "" && (!data.artworkUrl.startsWith("https://") || data.artworkUrl.length > 500)) {
    data.artworkUrl = "";     // 이상한 주소는 저장하지 않음
  }

  try {
    const id = await logService.addLog(data);
    res.status(201).json({ id: id });
  } catch (error) {
    sendError(res, error);
  }
}

async function deleteLog(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "기록 번호가 올바르지 않아요." });
  }

  try {
    const count = await logService.deleteLog(id);
    if (count === 0) {
      return res.status(404).json({ message: "이미 삭제됐거나 없는 기록이에요." });
    }
    res.json({ deleted: id });
  } catch (error) {
    sendError(res, error);
  }
}

module.exports = { getOptions, getLogs, addLog, deleteLog };
