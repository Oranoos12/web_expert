# Filmlijst (WP3 - FeathersJS)

Elke user bewaart zijn films met een titel, een jaar en een score.
Een admin ziet alle films en mag films verwijderen.
De frontend toont wijzigingen live via Socket.io.

## Starten

1. MongoDB starten (in de map newWp3): `docker compose up -d`
2. Packages installeren (in de map filmlijst): `npm install`
3. De admin aanmaken: `npm run seed`
4. De server starten: `npm run dev`
5. Open http://localhost:3030

Admin: `admin@films.be` / `admin123` (zie `config/default.json`).

## Routes (met JWT-token)

| Methode | Route | Wie |
| --- | --- | --- |
| POST | /users | iedereen (registreren) |
| POST | /authentication | iedereen (inloggen) |
| GET | /films | user: eigen films, admin: alle films |
| GET | /films/:id | eigenaar of admin |
| POST | /films | ingelogde user |
| PATCH | /films/:id | eigenaar of admin |
| DELETE | /films/:id | alleen admin |

Alle requests staan in `films.http` (WebStorm http-client).

## Validatie

- titel: tekst van 2 tot 100 tekens
- jaar: geheel getal van 1900 tot 2030
- score: geheel getal van 1 tot 10
- email: geldig email, maar 1 keer (anders 409)
- wachtwoord: minstens 6 tekens

## Testen

`npm run coverage` voert alle testen uit (mocha) en toont de code coverage (c8).

## Extra's

- frontend in `public/` (HTML + JavaScript)
- testen met meer dan 60% coverage
- sockets: live updates in de frontend (`src/channels.js` + `public/app.js`)
- role-based authentication met feathers-permissions (admin / user)