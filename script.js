const API1 = "http://localhost:3000/patients";
const API2 = "http://localhost:3000/medicaments";

let idPatientEnCours = null;
let idMedicamentEnCours = null;

// ────────────────────────────────────────────────
// AU CHARGEMENT
// ────────────────────────────────────────────────
window.addEventListener("load", function() {
    chargerPatients();
    chargerMedicaments();
});

// ────────────────────────────────────────────────
// NAVIGATION
// ────────────────────────────────────────────────
function switchTab(tab) {
    const section_patients = document.getElementById("section_patients");
    const section_medicaments = document.getElementById("section_medicaments");
    const section_tableau = document.getElementById("section_tableau");
    const btnPatients = document.getElementById("btn_patients");
    const btnMedicaments = document.getElementById("btn_medicaments");
    const btnTableau = document.getElementById("btn_tableau");

    section_patients.style.display = "none";
    section_medicaments.style.display = "none";
    section_tableau.style.display = "none";

    btnPatients.classList.remove("active");
    btnMedicaments.classList.remove("active");
    btnTableau.classList.remove("active");

    if (tab === "patients") {
        section_patients.style.display = "flex";
        btnPatients.classList.add("active");
    } else if (tab === "medicaments") {
        section_medicaments.style.display = "flex";
        btnMedicaments.classList.add("active");
    } else {
        section_tableau.style.display = "flex";
        btnTableau.classList.add("active");
        chargerTableauComplet();
    }
}

// ────────────────────────────────────────────────
// CHARGER PATIENTS → GET
// ────────────────────────────────────────────────
function chargerPatients() {
    fetch(API1)
        .then(r => r.json())
        .then(patients => {
            const tbody = document.getElementById("tbody_patients");
            const select = document.getElementById("patient_id");
            tbody.innerHTML = "";
            select.innerHTML = "";

            patients.forEach(p => {
                ajouterLignePatient(p.id, p.nom, p.prenom, p.age);

                const option = document.createElement("option");
                option.value = p.id;
                option.textContent = p.nom + " " + p.prenom;
                select.appendChild(option);
            });
        });
}

// ────────────────────────────────────────────────
// CHARGER MEDICAMENTS → GET
// ────────────────────────────────────────────────
function chargerMedicaments() {
    fetch(API2)
        .then(r => r.json())
        .then(medicaments => {
            const tbody = document.getElementById("tbody_medicaments");
            tbody.innerHTML = "";
            medicaments.forEach(m => {
                ajouterLigneMedicament(m.id, m.nom, m.prenom, m.nom_medicament, m.dose);
            });
        });
}

// ────────────────────────────────────────────────
// CHARGER TABLEAU COMPLET → GET avec jointure
// ────────────────────────────────────────────────
function chargerTableauComplet() {
    fetch(API2)
        .then(r => r.json())
        .then(medicaments => {
            const tbody = document.getElementById("tbody_tableau");
            tbody.innerHTML = "";
            medicaments.forEach(m => {
                const ligne = document.createElement("tr");
                ligne.innerHTML = `
                    <td>${m.nom}</td>
                    <td>${m.prenom}</td>
                    <td>${m.age}</td>
                    <td>${m.nom_medicament}</td>
                    <td>${m.dose}</td>
                `;
                tbody.appendChild(ligne);
            });
        });
}

// ────────────────────────────────────────────────
// AJOUTER LIGNE PATIENT
// ────────────────────────────────────────────────
function ajouterLignePatient(id, nom, prenom, age) {
    const tbody = document.getElementById("tbody_patients");
    const ligne = document.createElement("tr");
    ligne.setAttribute("data-id", id);
    ligne.innerHTML = `
        <td>${nom}</td>
        <td>${prenom}</td>
        <td>${age}</td>
        <td>
            <button class="btn_modifier" onclick="preparerModificationPatient(${id})">Modifier</button>
            <button class="btn_supprimer" onclick="supprimerPatient(this, ${id})">Supprimer</button>
        </td>
    `;
    tbody.appendChild(ligne);
}

// ────────────────────────────────────────────────
// AJOUTER LIGNE MEDICAMENT
// ────────────────────────────────────────────────
function ajouterLigneMedicament(id, nom, prenom, nom_medicament, dose) {
    const tbody = document.getElementById("tbody_medicaments");
    const ligne = document.createElement("tr");
    ligne.setAttribute("data-id", id);
    ligne.innerHTML = `
        <td>${nom} ${prenom}</td>
        <td>${nom_medicament}</td>
        <td>${dose}</td>
        <td>
            <button class="btn_modifier" onclick="preparerModificationMedicament(${id})">Modifier</button>
            <button class="btn_supprimer" onclick="supprimerMedicament(this, ${id})">Supprimer</button>
        </td>
    `;
    tbody.appendChild(ligne);
}

// ────────────────────────────────────────────────
// FORMULAIRE PATIENT → POST ou PUT
// ────────────────────────────────────────────────
document.getElementById("form_patient").addEventListener("submit", function(e) {
    e.preventDefault();

    const nom = document.getElementById("nom").value.trim();
    const prenom = document.getElementById("prenom").value.trim();
    const age = document.getElementById("age").value;

    if (!nom || !prenom || !age) {
        alert("Remplis tous les champs !");
        return;
    }

    const donnees = { nom, prenom, age: parseInt(age) };

    if (idPatientEnCours !== null) {
        fetch(API1 + "/" + idPatientEnCours, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(donnees)
            })
            .then(() => {
                chargerPatients();
                resetFormulairePatient();
            });
    } else {
        fetch(API1, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(donnees)
            })
            .then(r => r.json())
            .then(p => {
                ajouterLignePatient(p.id, p.nom, p.prenom, p.age);
                resetFormulairePatient();
            });
    }
});

// ────────────────────────────────────────────────
// FORMULAIRE MEDICAMENT → POST ou PUT
// ────────────────────────────────────────────────
document.getElementById("form_medicament").addEventListener("submit", function(e) {
    e.preventDefault();

    const patient_id = document.getElementById("patient_id").value;
    const nom_medicament = document.getElementById("nom_medicament").value.trim();
    const dose = document.getElementById("dose").value.trim();

    if (!patient_id || !nom_medicament || !dose) {
        alert("Remplis tous les champs !");
        return;
    }

    const donnees = {
        patient_id: parseInt(patient_id),
        nom_medicament,
        dose
    };

    if (idMedicamentEnCours !== null) {
        fetch(API2 + "/" + idMedicamentEnCours, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(donnees)
            })
            .then(() => {
                chargerMedicaments();
                resetFormulaireMedicament();
            });
    } else {
        fetch(API2, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(donnees)
            })
            .then(r => r.json())
            .then(m => {
                ajouterLigneMedicament(m.id, m.nom, m.prenom, m.nom_medicament, m.dose);
                resetFormulaireMedicament();
            });
    }
});

// ────────────────────────────────────────────────
// PRÉPARER MODIFICATION PATIENT
// ────────────────────────────────────────────────
function preparerModificationPatient(id) {
    const ligne = document.querySelector(`#tbody_patients tr[data-id="${id}"]`);
    document.getElementById("nom").value = ligne.cells[0].textContent;
    document.getElementById("prenom").value = ligne.cells[1].textContent;
    document.getElementById("age").value = ligne.cells[2].textContent;
    idPatientEnCours = id;
    document.getElementById("btn_ajout_patient").textContent = "Enregistrer";
    document.getElementById("btn_annuler_patient").style.display = "block";
    document.getElementById("titre_patient").textContent = "Modifier un patient";
}

// ────────────────────────────────────────────────
// PRÉPARER MODIFICATION MEDICAMENT
// ────────────────────────────────────────────────
function preparerModificationMedicament(id) {
    const ligne = document.querySelector(`#tbody_medicaments tr[data-id="${id}"]`);
    document.getElementById("nom_medicament").value = ligne.cells[1].textContent;
    document.getElementById("dose").value = ligne.cells[2].textContent;
    idMedicamentEnCours = id;
    document.getElementById("btn_ajout_medicament").textContent = "Enregistrer";
    document.getElementById("btn_annuler_medicament").style.display = "block";
    document.getElementById("titre_medicament").textContent = "Modifier un médicament";
}

// ────────────────────────────────────────────────
// SUPPRIMER PATIENT
// ────────────────────────────────────────────────
function supprimerPatient(bouton, id) {
    if (!confirm("Supprimer ce patient ?")) return;
    fetch(API1 + "/" + id, { method: "DELETE" })
        .then(() => {
            bouton.parentElement.parentElement.remove();
            chargerPatients();
        });
}

// ────────────────────────────────────────────────
// SUPPRIMER MEDICAMENT
// ────────────────────────────────────────────────
function supprimerMedicament(bouton, id) {
    if (!confirm("Supprimer ce médicament ?")) return;
    fetch(API2 + "/" + id, { method: "DELETE" })
        .then(() => {
            bouton.parentElement.parentElement.remove();
        });
}

// ────────────────────────────────────────────────
// RESET FORMULAIRES
// ────────────────────────────────────────────────
function resetFormulairePatient() {
    idPatientEnCours = null;
    document.getElementById("btn_ajout_patient").textContent = "Ajouter";
    document.getElementById("btn_annuler_patient").style.display = "none";
    document.getElementById("titre_patient").textContent = "Ajouter un patient";
    document.getElementById("form_patient").reset();
}

function resetFormulaireMedicament() {
    idMedicamentEnCours = null;
    document.getElementById("btn_ajout_medicament").textContent = "Ajouter";
    document.getElementById("btn_annuler_medicament").style.display = "none";
    document.getElementById("titre_medicament").textContent = "Ajouter un médicament";
    document.getElementById("form_medicament").reset();
}