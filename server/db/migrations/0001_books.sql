create table books (
  id integer primary key,
  title text not null,
  authors text not null default '[]',
  image_url text not null,
  description text,
  isbn text,
  publisher text,
  language_code text,
  num_pages integer,
  publication_year integer,
  average_rating real,
  ratings_count integer
);

create index books_language_code on books (language_code);
create index books_average_rating on books (average_rating);
create index books_isbn on books (isbn);

create virtual table books_fts using fts5(title, content = '', tokenize = 'porter unicode61 remove_diacritics 2');
