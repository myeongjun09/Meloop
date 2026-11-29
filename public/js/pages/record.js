// record.html에서 쓰는 코드
// 1) 곡을 검색해서 고르면 곡 정보가 오른쪽 입력칸에 채워짐
// 2) 기분·상황을 골라서 기록을 서버(DB)에 저장함

// 곡 찾기 쪽 요소
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const searchStatus = document.getElementById("searchStatus");
const searchResults = document.getElementById("searchResults");

// 기록 작성 쪽 요소
const form = document.getElementById("recordForm");
const titleInput = document.getElementById("titleInput");
const artistInput = document.getElementById("artistInput");
const dateInput = document.getElementById("dateInput");
const externalIdInput = document.getElementById("externalIdInput");
const artworkInput = document.getElementById("artworkInput");
const moodBox = document.getElementById("moodBox");
const situationBox = document.getElementById("situationBox");
const coverBox = document.getElementById("coverBox");
const notice = document.getElementById("notice");
const message = document.getElementById("message");
const afterSave = document.getElementById("afterSave");
const saveButton = document.getElementById("saveButton");

// 처음 화면 준비
dateInput.value = getNowForInput();
showCover("");
loadOptions();

searchForm.addEventListener("submit", handleSearch);
form.addEventListener("submit", handleSubmit);

// 검색 화면에서 [기록하기]를 눌러 넘어온 경우: 곡 정보를 미리 채움
const params = new URLSearchParams(location.search);
if (params.get("title")) {
  fillSong({
    title: params.get("title"),
    artist: params.get("artist") || "",
    externalId: params.get("external_id") || "",
    artworkUrl: params.get("art") || ""
  });
} else {
  notice.textContent = "먼저 왼쪽에서 곡을 검색해서 고르면, 곡 정보가 오른쪽에 채워져요.";
}

// 현재 시간을 datetime-local 입력칸에 맞는 모양(2026-11-26T08:30)으로 만드는 함수
function getNowForInput() {
  const now = new Date();
  // toISOString()은 세계 표준시 기준이라, 한국 시간으로 맞춰 줌
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

// 기분, 상황 목록을 서버(DB)에서 가져와서 선택 버튼을 만드는 함수
async function loadOptions() {
  try {
    const options = await getOptions();      // meloopApi.js의 함수
    makeChoices(moodBox, "mood", options.moods);
    makeChoices(situationBox, "situation", options.situations);
  } catch (error) {
    console.log(error);
    message.textContent = error.message;
    saveButton.disabled = true;              // 목록이 없으면 저장할 수 없음
  }
}

// ---------- 곡 찾기 ----------

// 검색 버튼을 눌렀을 때 실행되는 함수
async function handleSearch(event) {
  event.preventDefault();   // 페이지가 새로고침되는 것을 막음

  const keyword = searchInput.value.trim();
  if (keyword === "") {
    searchStatus.textContent = "검색어를 입력해 주세요.";
    return;
  }

  searchStatus.textContent = "검색 중...";
  searchResults.textContent = "";

  try {
    const songs = await searchMusic(keyword);   // musicApi.js의 함수
    showSearchResults(songs);
  } catch (error) {
    console.log(error);
    searchStatus.textContent = "검색에 실패했어요. 잠시 뒤 다시 시도해 주세요.";
  }
}

// 검색 결과 목록을 그리는 함수
function showSearchResults(songs) {
  if (songs.length === 0) {
    searchStatus.textContent = "검색 결과가 없어요. 다른 검색어로 시도해 보세요.";
    return;
  }

  searchStatus.textContent = songs.length + "곡을 찾았어요. 기록할 곡의 [선택]을 눌러 주세요.";

  for (const song of songs) {
    searchResults.appendChild(createPickItem(song));
  }
}

// 곡 하나를 목록의 한 줄(li)로 만드는 함수
function createPickItem(song) {
  const li = document.createElement("li");

  // 앨범 표지
  const cover = document.createElement("div");
  cover.className = "cover";
  if (song.artworkUrl.startsWith("https://")) {
    const img = document.createElement("img");
    img.src = song.artworkUrl;
    img.alt = song.title + " 앨범 표지";
    cover.appendChild(img);
  } else {
    cover.textContent = "♪";
  }

  // 곡 정보
  const info = document.createElement("div");

  const title = document.createElement("div");
  title.className = "song";
  title.textContent = song.title;

  const artist = document.createElement("div");
  artist.className = "artist";
  artist.textContent = song.artist;

  info.appendChild(title);
  info.appendChild(artist);

  // 선택 버튼: 누르면 곡 정보가 오른쪽 입력칸에 채워짐
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-small";
  button.textContent = "선택";
  button.addEventListener("click", function () {
    // 이전에 고른 곡의 강조 표시를 지우고, 이 곡을 강조함
    for (const item of searchResults.children) {
      item.className = "";
    }
    li.className = "picked";

    fillSong(song);
  });

  li.appendChild(cover);
  li.appendChild(info);
  li.appendChild(button);

  return li;
}

// ---------- 기록 작성 ----------

// 고른 곡의 정보를 입력칸에 채우는 함수
function fillSong(song) {
  titleInput.value = song.title;
  artistInput.value = song.artist;
  externalIdInput.value = song.externalId;
  artworkInput.value = song.artworkUrl;
  showCover(song.artworkUrl);

  message.textContent = "";
  afterSave.hidden = true;
  notice.textContent = "곡 정보를 채웠어요. 이름이 영어로 나왔다면 한글로 고치고, 기분과 상황을 골라 주세요.";
}

// 앨범 표지를 보여주는 함수 (없으면 ♪ 표시)
function showCover(url) {
  coverBox.textContent = "";

  if (url.startsWith("https://")) {
    const img = document.createElement("img");
    img.src = url;
    img.alt = "앨범 표지";
    coverBox.appendChild(img);
  } else {
    coverBox.textContent = "♪";
  }
}

// 기분, 상황 선택 버튼(라디오 버튼)을 만드는 함수
// list는 DB에서 받은 [{id: 1, name: "설렘"}, ...] 모양
function makeChoices(box, name, list) {
  for (let i = 0; i < list.length; i++) {
    const input = document.createElement("input");
    input.type = "radio";
    input.name = name;
    input.id = name + i;
    input.value = list[i].name;
    input.required = true;      // 하나는 꼭 골라야 저장됨

    const label = document.createElement("label");
    label.htmlFor = input.id;
    label.textContent = list[i].name;

    box.appendChild(input);
    box.appendChild(label);
  }
}

// 저장 버튼을 눌렀을 때 실행되는 함수
async function handleSubmit(event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  const artist = artistInput.value.trim();

  if (title === "" || artist === "") {
    message.textContent = "곡 제목과 아티스트를 입력해 주세요.";
    return;
  }

  // 입력한 값을 하나의 기록으로 묶음 (DB의 listen_log 한 줄에 해당)
  const record = {
    title: title,
    artist: artist,
    artworkUrl: artworkInput.value,
    mood: form.elements["mood"].value,
    situation: form.elements["situation"].value,
    // datetime-local은 "2026-11-26T08:30" 모양이라 DB(DATETIME) 모양으로 바꿈
    listenedAt: dateInput.value.replace("T", " ") + ":00"
  };

  // 저장하는 동안 버튼을 잠가서 같은 기록이 두 번 저장되는 것을 막음
  saveButton.disabled = true;
  message.textContent = "저장 중...";

  try {
    await addLog(record);       // meloopApi.js의 함수: 서버로 보내서 DB에 저장
    message.textContent = "'" + record.title + "' 기록을 DB에 저장했어요.";
    afterSave.hidden = false;
  } catch (error) {
    console.log(error);
    message.textContent = "저장에 실패했어요: " + error.message;
  }

  saveButton.disabled = false;
}
