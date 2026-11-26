// history.html(기록 목록)에서 쓰는 코드
// 저장된 기록을 최신순으로 모두 보여주고, 하나씩 삭제할 수 있음

const historyList = document.getElementById("historyList");
const historyCount = document.getElementById("historyCount");

showHistory();

// 저장된 기록을 불러오는 함수
// 나중에 서버를 만들면 이 함수 안을 fetch로 바꾸면 됨
function loadRecords() {
  try {
    return JSON.parse(localStorage.getItem("meloopRecords") || "[]");
  } catch (error) {
    return [];
  }
}

// 기록을 저장하는 함수 (삭제 후 다시 저장할 때 씀)
function saveRecords(records) {
  localStorage.setItem("meloopRecords", JSON.stringify(records));
}

// 전체 기록을 최신순으로 화면에 그리는 함수
function showHistory() {
  const records = loadRecords();

  historyList.textContent = "";
  historyCount.textContent = "총 " + records.length + "건";

  if (records.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "아직 기록이 없어요. '기록하기'에서 첫 곡을 남겨 보세요.";
    historyList.appendChild(empty);
    return;
  }

  // 삭제할 때 원래 위치를 알아야 해서, 번호(index)를 같이 들고 정렬함
  const items = records.map(function (record, index) {
    return { record: record, index: index };
  });
  items.sort(function (a, b) {
    return String(b.record.listenedAt || "").localeCompare(String(a.record.listenedAt || ""));
  });

  for (const item of items) {
    historyList.appendChild(createItem(item.record, item.index));
  }
}

// 기록 하나를 목록의 한 줄(li)로 만드는 함수
function createItem(record, index) {
  const li = document.createElement("li");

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

  // 삭제 버튼
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "btn btn-small";
  remove.textContent = "삭제";
  remove.addEventListener("click", function () {
    deleteRecord(index, record.title);
  });

  info.appendChild(title);
  info.appendChild(artist);
  info.appendChild(tags);
  info.appendChild(remove);

  const when = document.createElement("div");
  when.className = "when";
  when.textContent = formatDate(String(record.listenedAt || ""));

  li.appendChild(cover);
  li.appendChild(info);
  li.appendChild(when);

  return li;
}

// 기록 하나를 삭제하는 함수 (확인창을 먼저 띄움)
function deleteRecord(index, title) {
  if (!confirm("'" + title + "' 기록을 삭제할까요?")) {
    return;
  }

  const records = loadRecords();
  records.splice(index, 1);   // index 위치의 기록 1개를 지움
  saveRecords(records);
  showHistory();
}

// "2026-11-26 08:30:00" → "2026.11.26 08:30" 으로 바꾸는 함수
function formatDate(text) {
  return text.slice(0, 4) + "." + text.slice(5, 7) + "." + text.slice(8, 10) + " " + text.slice(11, 16);
}
