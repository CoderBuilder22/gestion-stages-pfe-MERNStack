import { useEffect, useState } from "react";
import { getUsers } from "../../apis/utilisateur";
import "./EnseignantListeEtudiants.css";

function EnseignantListeEtudiants() {
  const [etudiants, setEtudiants] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchEtudiants();
  }, []);

  const fetchEtudiants = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getUsers("Etudiant");
      setEtudiants(response.users || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Erreur lors du chargement des étudiants.",
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredEtudiants = etudiants.filter((etudiant) => {
    const value = search.toLowerCase();

    return (
      `${etudiant.nom} ${etudiant.prenom}`.toLowerCase().includes(value) ||
      (etudiant.email || "").toLowerCase().includes(value) ||
      (etudiant.numeroInscription || "").toLowerCase().includes(value) ||
      (etudiant.specialite || "").toLowerCase().includes(value) ||
      (etudiant.filiere?.nom || "").toLowerCase().includes(value)
    );
  });

  return (
    <div className="enseignant-etudiants-page">
      <div className="enseignant-page-header">
        <div>
          <h2>Liste des étudiants</h2>
          <p>Consultez les informations des étudiants inscrits.</p>
        </div>
      </div>

      <div className="enseignant-etudiants-card">
        <div className="enseignant-etudiants-header">
          <div>
            <h4>Étudiants inscrits</h4>
            <p>{etudiants.length} étudiant(s) enregistré(s)</p>
          </div>

          <div className="enseignant-search">
            <i className="bi bi-search"></i>
            <input
              type="text"
              placeholder="Rechercher un étudiant..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="enseignant-loading">
            <div className="spinner-border text-primary"></div>
            <p>Chargement des étudiants...</p>
          </div>
        ) : error ? (
          <div className="alert alert-danger">
            {error}
            <button
              className="btn btn-sm btn-outline-danger ms-3"
              onClick={fetchEtudiants}
            >
              Réessayer
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table enseignant-etudiants-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Étudiant</th>
                  <th>Email</th>
                  <th>Téléphone</th>
                  <th>N° Inscription</th>
                  <th>Spécialité</th>
                  <th>Niveau</th>
                  <th>Filière</th>
                </tr>
              </thead>

              <tbody>
                {filteredEtudiants.length > 0 ? (
                  filteredEtudiants.map((etudiant, index) => (
                    <tr key={etudiant._id}>
                      <td>{index + 1}</td>

                      <td>
                        <div className="enseignant-student-name">
                          <div className="enseignant-student-avatar">
                            {etudiant.prenom?.charAt(0)}
                            {etudiant.nom?.charAt(0)}
                          </div>
                          <strong>
                            {etudiant.prenom} {etudiant.nom}
                          </strong>
                        </div>
                      </td>

                      <td>{etudiant.email}</td>
                      <td>{etudiant.telephone || "Non renseigné"}</td>
                      <td>{etudiant.numeroInscription || "-"}</td>
                      <td>{etudiant.specialite || "-"}</td>
                      <td>{etudiant.niveau || "-"}</td>
                      <td>{etudiant.filiere?.nom || "-"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center py-4">
                      Aucun étudiant trouvé.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && (
          <div className="enseignant-table-footer">
            Affichage de {filteredEtudiants.length} étudiant(s) sur{" "}
            {etudiants.length}
          </div>
        )}
      </div>
    </div>
  );
}

export default EnseignantListeEtudiants;
