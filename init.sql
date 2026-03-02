CREATE TABLE IF NOT EXISTS zadania (
                                       id INT AUTO_INCREMENT PRIMARY KEY,
                                       tresc VARCHAR(255) NOT NULL
    );

INSERT INTO zadania (tresc) VALUES ('To zadanie jest z Dockera!'), ('Dziala automatycznie');