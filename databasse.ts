import Sqlite3 from "better-sqlite3";

const db = Sqlite3("./database/db.sqlite");

db.exec(`
    CREATE TABLE IF NOT EXISTS patients (
        id      INTEGER PRIMARY KEY AUTOINCREMENT,
        nom     TEXT NOT NULL,
        prenom  TEXT NOT NULL,
        age     INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS medicaments (
        id              INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id      INTEGER NOT NULL,
        nom_medicament  TEXT NOT NULL,
        dose            TEXT NOT NULL,
        FOREIGN KEY (patient_id) REFERENCES patients(id)
    );
`);

console.log("Base de données prête !");

export default db;