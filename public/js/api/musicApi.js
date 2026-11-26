// iTunes 검색 API 주소
const ITUNES_URL = "https://itunes.apple.com/search";

// 곡을 검색하는 함수 (search.js에서 사용함)
// 한국 스토어(kr)에서 먼저 찾고, 결과가 없으면 미국 스토어(us)에서 다시 찾음
async function searchMusic(keyword) {
  let songs = await requestItunes(keyword, "kr");

  if (songs.length === 0) {
    songs = await requestItunes(keyword, "us");
  }

  return songs;
}

// iTunes에 검색을 요청하는 함수
// fetch는 CORS 때문에 막힐 수 있어서 <script> 태그로 불러오는 방식(JSONP)을 사용함
// 1. 결과를 받을 함수를 만들어 둠
// 2. <script> 태그를 화면에 붙이면 iTunes가 그 함수를 실행시켜 줌
function requestItunes(keyword, country) {
  return new Promise(function (resolve, reject) {
    // 함수 이름이 겹치지 않게 현재 시간을 붙임
    const callbackName = "handleItunes" + Date.now();

    // iTunes가 결과를 보내면 실행되는 함수
    window[callbackName] = function (data) {
      script.remove();                 // 다 쓴 script 태그 삭제
      delete window[callbackName];     // 임시 함수 삭제
      resolve(makeSongList(data.results));
    };

    // 요청 주소 만들기
    const url = ITUNES_URL
      + "?term=" + encodeURIComponent(keyword)
      + "&media=music&entity=song&limit=20"
      + "&country=" + country
      + "&callback=" + callbackName;

    // script 태그를 만들어서 붙이면 요청이 시작됨
    const script = document.createElement("script");
    script.src = url;

    // 불러오기에 실패했을 때
    script.onerror = function () {
      script.remove();
      delete window[callbackName];
      reject(new Error("iTunes에 연결하지 못했어요."));
    };

    document.body.appendChild(script);
  });
}

// iTunes 결과에서 필요한 정보만 골라 배열로 만드는 함수
function makeSongList(results) {
  const songs = [];

  for (const item of results) {
    // 제목이나 가수 정보가 없는 결과는 건너뜀
    if (!item.trackName || !item.artistName) {
      continue;
    }

    songs.push({
      externalId: String(item.trackId),   // 나중에 DB의 external_track_id로 사용
      title: item.trackName,              // song.title
      artist: item.artistName,            // artist.name
      album: item.collectionName || "",
      // 100x100 이미지를 조금 더 큰 200x200으로 바꿈
      artworkUrl: (item.artworkUrl100 || "").replace("100x100bb", "200x200bb")
    });
  }

  return songs;
}