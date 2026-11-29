// statistics.html(통계)에서 쓰는 코드
// 서버(DB)에서 기록을 받아서 기분, 상황, 아티스트, 곡, 시간대별로 세어 보여줌

const periodBox = document.getElementById("periodBox");
const statsMessage = document.getElementById("statsMessage");

const sumCount = document.getElementById("sumCount");
const sumSongs = document.getElementById("sumSongs");
const sumArtists = document.getElementById("sumArtists");

const moodRank = document.getElementById("moodRank");
const situationRank = document.getElementById("situationRank");
const artistRank = document.getElementById("artistRank");
const songRank = document.getElementById("songRank");
const timeRank = document.getElementById("timeRank");
const comboRank = document.getElementById("comboRank");

let records = [];        // 서버에서 받은 전체 기록
let period = "all";      // 지금 선택된 기간: "all"(전체) 또는 "month"(이번 달)

start();

// 기록을 불러오고 화면을 처음 그리는 함수
async function start() {
  try {
    records = await getLogs();       // meloopApi.js의 함수
  } catch (error) {
    console.log(error);
    statsMessage.textContent = error.message;
    return;
  }

  // 기간 버튼을 누르면 다시 계산해서 그림
  for (const button of periodBox.querySelectorAll("button")) {
    button.addEventListener("click", function () {
      period = button.dataset.period;
      for (const other of periodBox.querySelectorAll("button")) {
        other.setAttribute("aria-pressed", other === button ? "true" : "false");
      }
      render();
    });
  }

  render();
}

// 선택한 기간의 기록으로 모든 통계를 다시 그리는 함수
function render() {
  const list = getPeriodRecords();

  if (records.length === 0) {
    statsMessage.textContent = "아직 기록이 없어요. '기록하기'에서 첫 곡을 남겨 보세요.";
  } else if (list.length === 0) {
    statsMessage.textContent = "이 기간의 기록이 아직 없어요.";
  } else {
    statsMessage.textContent = "";
  }

  showSummary(list);

  showRank(moodRank, countBy(list, function (r) { return r.mood; }, 7), "회");
  showRank(situationRank, countBy(list, function (r) { return r.situation; }, 7), "회");
  showRank(artistRank, countBy(list, function (r) { return r.artist; }, 5), "회");
  showRank(songRank, countBy(list, function (r) { return r.title + " · " + r.artist; }, 5), "회");
  showRank(timeRank, countTimeZones(list), "회");
  showRank(comboRank, countBy(list, function (r) { return r.mood + " · " + r.situation; }, 3), "회");
}

// 선택한 기간에 해당하는 기록만 골라내는 함수
function getPeriodRecords() {
  if (period === "all") {
    return records;
  }

  // 이번 달: listenedAt이 "2026-11"로 시작하는 기록
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const thisMonth = now.getFullYear() + "-" + month;

  return records.filter(function (record) {
    return String(record.listenedAt || "").startsWith(thisMonth);
  });
}

// 위쪽 요약(기록 수, 곡 수, 아티스트 수)을 보여주는 함수
function showSummary(list) {
  const songs = new Set();
  const artists = new Set();

  for (const record of list) {
    songs.add(record.title + "|" + record.artist);
    artists.add(record.artist);
  }

  sumCount.textContent = list.length + "건";
  sumSongs.textContent = songs.size + "곡";
  sumArtists.textContent = artists.size + "명";
}

// 항목별로 몇 번 나왔는지 세서 많은 순서대로 돌려주는 함수
// getKey는 기록 하나에서 "무엇을 기준으로 셀지" 꺼내는 함수
// SQL의 GROUP BY + COUNT + ORDER BY + LIMIT 와 같은 일을 함
function countBy(list, getKey, limit) {
  const counts = {};

  for (const item of list) {
    const name = getKey(item);
    counts[name] = (counts[name] || 0) + 1;
  }

  const result = Object.entries(counts);
  result.sort(function (a, b) {
    return b[1] - a[1];       // 횟수가 많은 순서
  });

  return result.slice(0, limit);
}

// 들은 시간을 4개 시간대로 나눠서 세는 함수
function countTimeZones(list) {
  const zones = [
    { name: "새벽 (0~5시)", from: 0, to: 5, count: 0 },
    { name: "아침 (6~11시)", from: 6, to: 11, count: 0 },
    { name: "오후 (12~17시)", from: 12, to: 17, count: 0 },
    { name: "저녁 (18~23시)", from: 18, to: 23, count: 0 }
  ];

  for (const record of list) {
    // "2026-11-28 21:07:00" 의 시간 부분(21)을 숫자로 꺼냄
    const hour = Number(String(record.listenedAt || "").slice(11, 13));
    for (const zone of zones) {
      if (hour >= zone.from && hour <= zone.to) {
        zone.count++;
      }
    }
  }

  // 시간대 순서는 그대로 두고, 한 번도 안 나온 시간대는 뺌
  const result = [];
  for (const zone of zones) {
    if (zone.count > 0) {
      result.push([zone.name, zone.count]);
    }
  }
  return result;
}

// 순위를 막대로 보여주는 함수
function showRank(box, ranking, unit) {
  box.textContent = "";

  if (ranking.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "기록이 아직 없어요.";
    box.appendChild(empty);
    return;
  }

  // 가장 큰 횟수를 기준으로 막대 길이를 정함
  let max = 0;
  for (const entry of ranking) {
    if (entry[1] > max) {
      max = entry[1];
    }
  }

  for (const entry of ranking) {
    const name = entry[0];
    const count = entry[1];

    const li = document.createElement("li");

    const row = document.createElement("div");
    row.className = "row";

    const nameText = document.createElement("span");
    nameText.textContent = name;

    const countText = document.createElement("span");
    countText.textContent = count + unit;

    row.appendChild(nameText);
    row.appendChild(countText);

    const track = document.createElement("div");
    track.className = "track";

    const fill = document.createElement("div");
    fill.className = "fill";
    fill.style.width = (count / max * 100) + "%";

    track.appendChild(fill);
    li.appendChild(row);
    li.appendChild(track);
    box.appendChild(li);
  }
}