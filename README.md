Prosta aplikacja webowa typu TODO. Backend napisany w **Node.js** z użyciem **Express**, dane trzymane w bazie **MySQL**. Frontend to czysty HTML + JavaScript komunikujący się z backendem przez `fetch`.

## Co robi aplikacja

Pozwala zarządzać listą zadań:

- wyświetla wszystkie zapisane w bazie zadania,
- dodaje nowe,
- usuwa istniejące po `id`,
- edytuje treść zadania po `id`.

## Backend — `server.js`

Serwer postawiony na Expressie, słucha na porcie **3000**. Używa `cors` (zapytania z innych origin) i `express.json()` (parsowanie JSON-a z body). Pliki frontendu z folderu `public/` są serwowane pod ścieżką `/start`.

### Połączenie z bazą

Funkcja `connectWithRetry()` próbuje nawiązać połączenie z MySQL i, jeśli się nie uda, ponawia próbę co 5 sekund. Dodatkowo nasłuchuje błędu `PROTOCOL_CONNECTION_LOST` — jak baza zerwie połączenie, samo się odnowi. Dzięki temu serwer nie pada, gdy baza chwilowo nie odpowiada.

### Endpointy

| Metoda | Ścieżka         | Co robi |
| ------ | --------------- | ------- |
| GET    | `/`             | Zwraca prostą wiadomość powitalną |
| GET    | `/zadania`      | Pobiera wszystkie zadania (`SELECT * FROM zadania`) |
| POST   | `/zadania`      | Dodaje nowe zadanie (`INSERT INTO zadania (tresc) VALUES (?)`) |
| PUT    | `/zadania/:id`  | Aktualizuje treść zadania o podanym `id` |
| DELETE | `/zadania/:id`  | Usuwa zadanie o podanym `id` |

Każdy endpoint obsługuje błędy bazy (`status 500`) oraz przypadek, gdy operacja nie zmieniła żadnego rekordu (`affectedRows === 0`) — wtedy zwracana jest informacja, że nie ma takiego `id`.

Zapytania SQL używają znaków zapytania (`?`) jako placeholderów — dane od użytkownika są przekazywane osobno, co chroni przed SQL injection.

## Frontend — `public/index.html`

Jeden plik HTML z trzema formularzami i listą zadań. Cała logika klienta to kilka asynchronicznych funkcji w `<script>`:

### `pobierzZadania()`

Pobiera listę zadań z `/zadania`, czyści `<ul>` i renderuje każde zadanie jako `<li>` z numerem `id` i treścią. Wywoływana po starcie strony oraz po każdej operacji (dodaniu/usunięciu/edycji), żeby lista zawsze była aktualna.

### `dodajZadanie()`

Bierze tekst z inputa, sprawdza czy nie jest pusty, wysyła `POST /zadania` z body `{ tresc: tekst }`. Po sukcesie czyści pole i odświeża listę.

### `usunZadanie()`

Pobiera `id` z inputa i wysyła `DELETE /zadania/:id`. Jeśli serwer odpowie sukcesem — odświeża listę. W przeciwnym razie pokazuje `alert` z komunikatem (np. że nie ma takiego `id`).

### `zedytujZadanie()`

Pobiera `id` oraz nową treść, wysyła `PUT /zadania/:id` z body `{ tresc: nowaTresc }`. Po sukcesie czyści inputy, odświeża listę i pokazuje komunikat zwrotny.

## Schemat bazy

Pojedyncza tabela `zadania`:

```sql
CREATE TABLE IF NOT EXISTS zadania (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tresc VARCHAR(255) NOT NULL
);
```

`id` jest generowane automatycznie, `tresc` to treść zadania (max 255 znaków).

## Przepływ danych

```
[Frontend / przeglądarka]
        │  fetch (GET/POST/PUT/DELETE)
        ▼
[Express — server.js]
        │  zapytania SQL z parametrami
        ▼
[Baza MySQL — tabela `zadania`]
```

Komunikacja w obie strony odbywa się przez JSON.
