// iTunes 검색 API 주소
const ITUNES_URL = "https://itunes.apple.com/search";

// 곡을 검색하는 함수 (search.js에서 이 함수를 사용함)
// 한국 스토어(kr)에서 먼저 찾고, 결과가 없으면 미국 스토어(us)에서 한 번 더 찾음
async function searchMusic(keyword) {
  let songs = await requestItunes(keyword, "kr");

  if (songs.length === 0) {
    songs = await requestItunes(keyword, "us");
  }

  return songs;
}

// 국가(country)를 정해서 iTunes에 검색을 요청하는 함수
// 브라우저가 iTunes에 직접 fetch하면 CORS 때문에 막힐 수 있어서,
// <script> 태그로 불러오는 방식(JSONP)을 사용함.
// iTunes가 결과를 callback 이름의 함수에 담아서 실행해 줌.
function requestItunes(keyword, country) {
  return new Promise(function (resolve, reject) {
    const callbackName = "handleItunes" + Date.now();
    const script = document.createElement("script");

    // 정리 작업: 쓴 script 태그와 함수를 지움
    function cleanUp() {
      clearTimeout(timer);
      script.remove();
      delete window[callbackName];
    }

    // 8초 안에 답이 없으면 실패 처리
    const timer = setTimeout(function () {
      cleanUp();
      reject(new Error("검색 시간이 초과됐어요."));
    }, 8000);

    // iTunes가 결과를 보내면 이 함수가 실행됨
    window[callbackName] = function (data) {
      cleanUp();
      resolve(makeSongList(data.results));
    };

    // 불러오기 자체가 실패했을 때
    script.onerror = function () {
      cleanUp();
      reject(new Error("iTunes에 연결하지 못했어요."));
    };

    script.src = ITUNES_URL
      + "?term=" + encodeURIComponent(keyword)
      + "&media=music&entity=song&limit=20"
      + "&country=" + country
      + "&callback=" + callbackName;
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
