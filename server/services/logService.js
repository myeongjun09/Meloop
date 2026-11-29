// SQL이 들어가는 파일: 기록 저장 · 조회 · 삭제
const pool = require("../db");

// 기분, 상황 목록 가져오기 (기록하기 화면의 선택 버튼에 사용)
async function getOptions() {
  const [moods] = await pool.query("SELECT mood_id AS id, name FROM mood ORDER BY mood_id");
  const [situations] = await pool.query("SELECT situation_id AS id, name FROM situation ORDER BY situation_id");
  return { moods: moods, situations: situations };
}

// 전체 기록 가져오기: 5개 테이블 중 4개를 JOIN해서 최신순으로
async function getLogs() {
  const sql = `
    SELECT l.log_id       AS id,
           s.title        AS title,
           a.name         AS artist,
           s.artwork_url  AS artworkUrl,
           m.name         AS mood,
           st.name        AS situation,
           l.listened_at  AS listenedAt
    FROM listen_log l
    JOIN song s       ON l.song_id = s.song_id
    JOIN artist a     ON s.artist_id = a.artist_id
    JOIN mood m       ON l.mood_id = m.mood_id
    JOIN situation st ON l.situation_id = st.situation_id
    ORDER BY l.listened_at DESC, l.log_id DESC`;

  const [rows] = await pool.query(sql);
  return rows;
}

// 기록 저장하기
// 아티스트 → 곡 → 청취 기록 순서로 저장하고, 하나라도 실패하면 전부 취소(트랜잭션)
async function addLog(data) {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // 1) 아티스트: 이미 있으면 그 번호를 쓰고, 없으면 새로 추가
    const [artistRows] = await conn.query(
      "SELECT artist_id FROM artist WHERE name = ?", [data.artist]
    );
    let artistId;
    if (artistRows.length > 0) {
      artistId = artistRows[0].artist_id;
    } else {
      const [result] = await conn.query("INSERT INTO artist (name) VALUES (?)", [data.artist]);
      artistId = result.insertId;
    }

    // 2) 곡: (제목 + 아티스트)가 이미 있으면 그 곡을 쓰고, 없으면 새로 추가
    const [songRows] = await conn.query(
      "SELECT song_id, artwork_url FROM song WHERE title = ? AND artist_id = ?",
      [data.title, artistId]
    );
    let songId;
    if (songRows.length > 0) {
      songId = songRows[0].song_id;
      // 앨범 표지가 비어 있던 곡이면 이번에 채움
      if (!songRows[0].artwork_url && data.artworkUrl) {
        await conn.query("UPDATE song SET artwork_url = ? WHERE song_id = ?", [data.artworkUrl, songId]);
      }
    } else {
      const [result] = await conn.query(
        "INSERT INTO song (title, artist_id, artwork_url) VALUES (?, ?, ?)",
        [data.title, artistId, data.artworkUrl || null]
      );
      songId = result.insertId;
    }

    // 3) 기분, 상황의 번호 찾기
    const moodId = await findId(conn, "SELECT mood_id AS id FROM mood WHERE name = ?", data.mood, "기분");
    const situationId = await findId(conn, "SELECT situation_id AS id FROM situation WHERE name = ?", data.situation, "상황");

    // 4) 청취 기록 1건 추가
    const [logResult] = await conn.query(
      "INSERT INTO listen_log (song_id, mood_id, situation_id, listened_at) VALUES (?, ?, ?, ?)",
      [songId, moodId, situationId, data.listenedAt]
    );

    await conn.commit();
    return logResult.insertId;
  } catch (error) {
    await conn.rollback();    // 중간에 실패하면 지금까지 한 저장을 모두 취소
    throw error;
  } finally {
    conn.release();           // 연결을 pool에 돌려줌
  }
}

// 이름으로 번호를 찾는 함수 (없는 기분·상황이면 오류)
async function findId(conn, sql, name, label) {
  const [rows] = await conn.query(sql, [name]);
  if (rows.length === 0) {
    const error = new Error("목록에 없는 " + label + "이에요: " + name);
    error.status = 400;
    throw error;
  }
  return rows[0].id;
}

// 기록 1건 삭제하기 (곡과 아티스트 정보는 남겨 둠)
async function deleteLog(id) {
  const [result] = await pool.query("DELETE FROM listen_log WHERE log_id = ?", [id]);
  return result.affectedRows;
}

module.exports = { getOptions, getLogs, addLog, deleteLog };
