// history.html(기록 목록)에서 쓰는 코드
// 서버(DB)에서 기록을 불러와 최신순으로 모두 보여주고, 하나씩 삭제할 수 있음

const historyList = document.getElementById("historyList");
const historyCount = document.getElementById("historyCount");

showHistory();

// 서버에서 기록을 받아 전체 목록을 화면에 그리는 함수
async function showHistory() {
  let records;

  try {
    records = await getLogs();       // meloopApi.js의 함수 (서버가 최신순으로 보내 줌)
  } catch (error) {
    console.log(error);
    historyCount.textContent = "";
    showMessage(error.message);
    return;
  }

  historyList.textContent = "";
  historyCount.textContent = "총 " + records.length + "건";

  if (records.length === 0) {
    showMessage("아직 기록이 없어요. '기록하기'에서 첫 곡을 남겨 보세요.");
    return;
  }

  for (const record of records) {
    historyList.appendChild(createItem(record));
  }
}

// 목록 자리에 안내 문구 한 줄을 보여주는 함수
function showMessage(text) {
  historyList.textContent = "";
  const li = document.createElement("li");
  li.className = "empty";
  li.textContent = text;
  historyList.appendChild(li);
}

// 기록 하나를 목록의 한 줄(li)로 만드는 함수
function createItem(record) {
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

  // 삭제 버튼: DB의 기록 번호(log_id)로 삭제를 요청함
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "btn btn-small";
  remove.textContent = "삭제";
  remove.addEventListener("click", function () {
    handleDelete(record, remove);
  });

  info.appendChild(title);
  info.appendChild(artist);
  info.appendChild(tags);
  info.appendChild(remove);

  const when = document.createElement("div");
  when.className = "when";
  when.textContent = formatDate(record.listenedAt);

  li.appendChild(cover);
  li.appendChild(info);
  li.appendChild(when);

  return li;
}

// 삭제 버튼을 눌렀을 때 실행되는 함수 (확인창을 먼저 띄움)
async function handleDelete(record, button) {
  if (!confirm("'" + record.title + "' 기록을 삭제할까요?")) {
    return;
  }

  button.disabled = true;   // 같은 삭제 요청이 두 번 가지 않도록 잠금

  try {
    await deleteLog(record.id);      // meloopApi.js의 함수
    showHistory();                   // 목록을 다시 불러와서 그림
  } catch (error) {
    console.log(error);
    alert("삭제에 실패했어요: " + error.message);
    button.disabled = false;
  }
}

// "2026-11-26 08:30:00" → "2026.11.26 08:30" 으로 바꾸는 함수
function formatDate(text) {
  return text.slice(0, 4) + "." + text.slice(5, 7) + "." + text.slice(8, 10) + " " + text.slice(11, 16);
}
