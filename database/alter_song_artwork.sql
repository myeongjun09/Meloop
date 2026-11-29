-- song 테이블에 앨범 표지 주소를 저장할 칸 추가
USE meloop;

ALTER TABLE song ADD artwork_url VARCHAR(500) NULL;
