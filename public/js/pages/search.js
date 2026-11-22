// search.html에서 쓰는 코드
// 주소의 ?q=검색어 를 읽어서 iTunes에서 검색하고 결과를 화면에 보여줌

const searchInput = document.querySelector(".search-bar input");
const statusText = document.getElementById("status");
const resultList = document.getElementById("results");
const pageTitle = document.getElementById("resultTitle");

// 주소에서 검색어 꺼내기 (예: search.html?q=Ditto → "Ditto")
const params = new URLSearchParams(location.search);
const keyword = (params.get("q") || "").trim();

// 검색창에 방금 검색한 단어를 다시 채워 둠
searchInput.value = keyword;

if (keyword === "") {
  statusText.textContent = "위 검색창에 곡 제목이나 아티스트를 입력해 보세요.";
} else {
  runSearch(keyword);
}

// 검색을 실행하고 결과를 보여주는 함수
async function runSearch(keyword) {
  pageTitle.textContent = "'" + keyword + "' 검색 결과";
  statusText.textContent = "검색 중...";

  try {
    const songs = await searchMusic(keyword);
    showResults(songs);
  } catch (error) {
    console.log(error);
    statusText.textContent = "검색에 실패했어요. 잠시 뒤 다시 시도해 주세요.";
  }
}

// 검색 결과 목록을 화면에 그리는 함수
function showResults(songs) {
  resultList.textContent = "";

  if (songs.length === 0) {
    statusText.textContent = "검색 결과가 없어요. 다른 검색어로 시도해 보세요.";
    return;
  }

  statusText.textContent = songs.length + "곡을 찾았어요.";

  for (const song of songs) {
    const item = createSongItem(song);
    resultList.appendChild(item);
  }
}

// 곡 하나를 목록의 한 줄(li)로 만드는 함수
function createSongItem(song) {
  const li = document.createElement("li");

  // 1) 앨범 표지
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

  // 2) 곡 정보 (제목, 아티스트, 앨범)
  const info = document.createElement("div");

  const title = document.createElement("div");
  title.className = "song";
  title.textContent = song.title;

  const artist = document.createElement("div");
  artist.className = "artist";
  artist.textContent = song.artist;

  const album = document.createElement("div");
  album.className = "album";
  album.textContent = song.album;

  info.appendChild(title);
  info.appendChild(artist);
  info.appendChild(album);

  // 3) 기록하기 버튼 (곡 정보를 주소에 담아서 record.html로 보냄)
  const recordParams = new URLSearchParams({
    title: song.title,
    artist: song.artist,
    external_id: song.externalId,
    art: song.artworkUrl
  });

  const button = document.createElement("a");
  button.className = "btn btn-small";
  button.href = "record.html?" + recordParams.toString();
  button.textContent = "기록하기";

  li.appendChild(cover);
  li.appendChild(info);
  li.appendChild(button);

  return li;
}
