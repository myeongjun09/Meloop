// 우리 서버(Express)에 요청하는 함수 모음
// 화면 코드(record.js, home.js 등)는 서버 주소를 몰라도 이 함수들만 부르면 됨

// 서버에 요청을 보내고, 결과(JSON)를 돌려주는 공통 함수
async function requestJson(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    // 서버가 꺼져 있을 때
    throw new Error("서버에 연결하지 못했어요. 서버가 켜져 있는지 확인해 주세요.");
  }

  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    data = null;
  }

  if (!response.ok) {
    if (data && data.message) {
      throw new Error(data.message);
    }
    if (response.status === 404) {
      throw new Error("서버 주소를 찾지 못했어요. http://localhost:3000 으로 열었는지 확인해 주세요.");
    }
    throw new Error("서버 오류가 났어요 (" + response.status + ")");
  }

  return data;
}

// 기분, 상황 목록 가져오기
function getOptions() {
  return requestJson("/api/options");
}

// 전체 기록 가져오기 (최신순)
function getLogs() {
  return requestJson("/api/logs");
}

// 기록 저장하기
function addLog(record) {
  return requestJson("/api/logs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(record)
  });
}

// 기록 삭제하기
function deleteLog(id) {
  return requestJson("/api/logs/" + id, { method: "DELETE" });
}
