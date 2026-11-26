// index.html(메인 화면)에서 쓰는 코드
// 기록하기 화면에서 저장한 기록을 불러와서 화면에 보여줌

const totalCount = document.getElementById("totalCount");
const monthCount = document.getElementById("monthCount");
const topArtist = document.getElementById("topArtist");
const recentList = document.getElementById("recentList");
const moodRank = document.getElementById("moodRank");
const situationRank = document.getElementById("situationRank");

// 저장된 기록을 모두 불러옴
const records = loadRecords();

// 이번 달 기록만 골라냄 (listenedAt이 "2026-11"로 시작하는 것)
const thisMonth = getThisMonth();
const monthRecords = records.filter(function (record) {
  return String(record.listenedAt || "").startsWith(thisMonth);
});

showSummary();
showRecent();
showRank(moodRank, countBy(monthRecords, "mood", 3));
showRank(situationRank, countBy(monthRecords, "situation", 3));

// 저장된 기록을 불러오는 함수
// 지금은 브라우저(localStorage)에서 불러옴
// 나중에 서버를 만들면 이 함수 안을 서버에서 받아오는 코드(fetch)로 바꾸면 됨
function loadRecords() {
  try {
    return JSON.parse(localStorage.getItem("meloopRecords") || "[]");
  } catch (error) {
    return [];
  }
}

// 이번 달을 "2026-11" 모양의 글자로 만드는 함수
function getThisMonth() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return now.getFullYear() + "-" + month;
}

// 항목별로 몇 번 나왔는지 세서 많은 순서대로 돌려주는 함수
// SQL의 GROUP BY + COUNT + ORDER BY + LIMIT 와 같은 일을 함
// 예: countBy(기록들, "mood", 3) → [["평온", 5], ["집중", 2], ["설렘", 1]]
function countBy(list, key, limit) {
  const counts = {};

  for (const item of list) {
    const name = item[key];
    counts[name] = (counts[name] || 0) + 1;
  }

  const result = Object.entries(counts);
  result.sort(function (a, b) {
    return b[1] - a[1]; // 횟수가 많은 순서
  });

  return result.slice(0, limit);
}

// 위쪽 요약(전체 기록 수, 이번 달 기록 수, 가장 많이 들은 아티스트)을 보여주는 함수
function showSummary() {
  totalCount.textContent = records.length + "건";
  monthCount.textContent = monthRecords.length + "건";

  // 아티스트별 횟수를 모두 센 뒤, 1등과 횟수가 같은 아티스트를 전부 모음 (동점이면 함께 표시)
  const artistCounts = countBy(records, "artist", records.length);

  if (artistCounts.length === 0) {
    topArtist.textContent = "-";
    return;
  }

  const topCount = artistCounts[0][1];
  const names = [];
  for (const entry of artistCounts) {
    if (entry[1] === topCount) {
      names.push(entry[0]);
    }
  }

  // 동점이 너무 많으면 화면이 길어지므로 2명까지만 보여주고 나머지는 "외 N명"으로 줄임
  if (names.length > 2) {
    topArtist.textContent = names[0] + ", " + names[1] + " 외 " + (names.length - 2) + "명";
  } else {
    topArtist.textContent = names.join(", ");
  }
}

// 최근 들은 곡 5개를 보여주는 함수
function showRecent() {
  recentList.textContent = "";

  if (records.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "아직 기록이 없어요. 위의 버튼으로 첫 곡을 기록해 보세요.";
    recentList.appendChild(empty);
    return;
  }

  // 들은 시간이 최근인 순서로 정렬 (원래 배열은 건드리지 않도록 복사해서 정렬)
  const sorted = records.slice();
  sorted.sort(function (a, b) {
    return String(b.listenedAt || "").localeCompare(String(a.listenedAt || ""));
  });

  const recent = sorted.slice(0, 5);
  for (const record of recent) {
    recentList.appendChild(createRecentItem(record));
  }
}

// 기록 하나를 목록의 한 줄(li)로 만드는 함수
function createRecentItem(record) {
  const li = document.createElement("li");

  // 앨범 표지
  const cover = document.createElement("div");
  cover.className = "cover";
  if (record.artworkUrl && record.artworkUrl.startsWith("https://")) {
    const img = document.createElement("img");
    img.src = record.artworkUrl;
    img.alt = record.title + " 앨범 표지";
    cover.appendChild(img);
  } else {
    cover.textContent = "♪";
  }

  // 곡 정보 (제목, 아티스트, 기분·상황 태그)
  const info = document.createElement("div");

  const title = document.createElement("div");
  title.className = "song";
  title.textContent = record.title;

  const artist = document.createElement("div");
  artist.className = "artist";
  artist.textContent = record.artist;

  const tags = document.createElement("div");
  tags.className = "tags";

  const moodTag = document.createElement("span");
  moodTag.className = "tag";
  moodTag.textContent = record.mood;

  const situationTag = document.createElement("span");
  situationTag.className = "tag";
  situationTag.textContent = record.situation;

  tags.appendChild(moodTag);
  tags.appendChild(situationTag);

  info.appendChild(title);
  info.appendChild(artist);
  info.appendChild(tags);

  // 들은 날짜·시간
  const when = document.createElement("div");
  when.className = "when";
  when.textContent = formatDate(String(record.listenedAt || ""));

  li.appendChild(cover);
  li.appendChild(info);
  li.appendChild(when);

  return li;
}

// "2026-11-26 08:30:00" → "11/26 08:30" 으로 바꾸는 함수
function formatDate(text) {
  return text.slice(5, 7) + "/" + text.slice(8, 10) + " " + text.slice(11, 16);
}

// 이번 달 기분·상황 순위를 막대로 보여주는 함수
function showRank(box, ranking) {
  box.textContent = "";

  if (ranking.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "이번 달 기록이 아직 없어요.";
    box.appendChild(empty);
    return;
  }

  // 1등의 횟수를 기준으로 막대 길이를 정함
  const max = ranking[0][1];

  for (const entry of ranking) {
    const name = entry[0];
    const count = entry[1];

    const li = document.createElement("li");

    const row = document.createElement("div");
    row.className = "row";

    const nameText = document.createElement("span");
    nameText.textContent = name;

    const countText = document.createElement("span");
    countText.textContent = count + "회";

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
