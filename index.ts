import Fastify from "fastify";
import cors from "@fastify/cors";
import db from "./database";

const fastify = Fastify();

fastify.register(cors, {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"]
});

// ── GET /patients ──
fastify.get("/patients", (request, reply) => {
    const patients = db.prepare("SELECT * FROM patients").all();
    reply.send(patients);
});

// ── POST /patients ──
fastify.post("/patients", (request, reply) => {
    const { nom, prenom, age } = request.body as {
        nom: string, prenom: string, age: number
    };
    if (!nom || !prenom || !age) {
        reply.code(400).send({ erreur: "Champs manquants" });
        return;
    }
    const result = db.prepare(
        "INSERT INTO patients (nom, prenom, age) VALUES (?, ?, ?)"
    ).run(nom, prenom, age);
    reply.code(201).send({ id: result.lastInsertRowid, nom, prenom, age });
});

// ── PUT /patients/:id ──
fastify.put("/patients/:id", (request, reply) => {
    const { id } = request.params as { id: string };
    const { nom, prenom, age } = request.body as {
        nom: string, prenom: string, age: number
    };
    db.prepare(
        "UPDATE patients SET nom = ?, prenom = ?, age = ? WHERE id = ?"
    ).run(nom, prenom, age, id);
    reply.send({ id, nom, prenom, age });
});

// ── DELETE /patients/:id ──
fastify.delete("/patients/:id", (request, reply) => {
    const { id } = request.params as { id: string };
    db.prepare("DELETE FROM patients WHERE id = ?").run(id);
    reply.send({ message: "Patient supprimé" });
});

// ── GET /medicaments → avec jointure ──
fastify.get("/medicaments", (request, reply) => {
    const medicaments = db.prepare(`
        SELECT
            medicaments.id,
            patients.nom,
            patients.prenom,
            patients.age,
            medicaments.nom_medicament,
            medicaments.dose
        FROM medicaments
        JOIN patients ON medicaments.patient_id = patients.id
    `).all();
    reply.send(medicaments);
});

// ── POST /medicaments ──
fastify.post("/medicaments", (request, reply) => {
    const { patient_id, nom_medicament, dose } = request.body as {
        patient_id: number, nom_medicament: string, dose: string
    };
    if (!patient_id || !nom_medicament || !dose) {
        reply.code(400).send({ erreur: "Champs manquants" });
        return;
    }
    const result = db.prepare(
        "INSERT INTO medicaments (patient_id, nom_medicament, dose) VALUES (?, ?, ?)"
    ).run(patient_id, nom_medicament, dose);

    const medicament = db.prepare(`
        SELECT
            medicaments.id,
            patients.nom,
            patients.prenom,
            patients.age,
            medicaments.nom_medicament,
            medicaments.dose
        FROM medicaments
        JOIN patients ON medicaments.patient_id = patients.id
        WHERE medicaments.id = ?
    `).get(result.lastInsertRowid);

    reply.code(201).send(medicament);
});

// ── PUT /medicaments/:id ──
fastify.put("/medicaments/:id", (request, reply) => {
    const { id } = request.params as { id: string };
    const { patient_id, nom_medicament, dose } = request.body as {
        patient_id: number, nom_medicament: string, dose: string
    };
    db.prepare(
        "UPDATE medicaments SET patient_id = ?, nom_medicament = ?, dose = ? WHERE id = ?"
    ).run(patient_id, nom_medicament, dose, id);
    reply.send({ id, patient_id, nom_medicament, dose });
});

// ── DELETE /medicaments/:id ──
fastify.delete("/medicaments/:id", (request, reply) => {
    const { id } = request.params as { id: string };
    db.prepare("DELETE FROM medicaments WHERE id = ?").run(id);
    reply.send({ message: "Médicament supprimé" });
});

// ── DÉMARRAGE ──
fastify.listen({ port: 3000 }, (err) => {
    if (err) { console.error(err); process.exit(1); }
    console.log("Serveur démarré sur http://localhost:3000");
});