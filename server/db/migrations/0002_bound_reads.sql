drop index books_average_rating;
drop index books_language_code;

create index books_by_year on books (publication_year, average_rating, num_pages, language_code);
create index books_by_rating on books (average_rating, publication_year, num_pages, language_code);
create index books_by_pages on books (num_pages, publication_year, average_rating, language_code);
create index books_by_language on books (language_code, publication_year, average_rating, num_pages);

create table catalog_stats (books integer not null);
insert into catalog_stats (books) select count(*) from books;
