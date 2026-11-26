drop DATABASE IF EXISTS meloop;
create DATABASE meloop;
USE meloop;

create table artist (
    artist_id int auto_increment primary key,
    name varchar(100) not null unique 
);

create table song (
    song_id int auto_increment primary KEY,
    title varchar(100) not null,
    artist_id int not null,
    UNIQUE (title, artist_id),
    foreign key (artist_id) references artist(artist_id)
);

create table mood(
    mood_id int auto_increment PRIMARY KEY,
    name varchar(50) not null unique
);

create table situation(
    situation_id int auto_increment primary KEY,
    name varchar(50) not null unique
);

create table listen_log(
    log_id int auto_increment PRIMARY KEY,
    song_id int not NULL,
    mood_id int not NULL,
    situation_id int not null,
    listened_at DATETIME not NULL,
    Foreign Key (song_id) REFERENCES song(song_id),
    Foreign Key (mood_id) REFERENCES mood(mood_id),
    Foreign Key (situation_id) REFERENCES situation(situation_id)
);
