import { useEffect, useState } from "react";
import { getSujetsEtudiant, postulerOffre } from "../../apis/etudiant";

function EtudiantSujets() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const etudiantId = user?._id || user?.id;

  const [sujets, setSujets] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSujets = async () => {
      try {
        const response = await getSujetsEtudiant();

        setSujets(
          (response.data || []).filter((s) => s.statut === "Disponible"),
        );
      } catch (err) {
        setError("Impossible de charger les sujets.");
      }
    };

    loadSujets();
  }, []);

  const handlePostuler = async (sujet) => {
    setMessage("");
    setError("");

    try {
      await postulerOffre({
        etudiant: etudiantId,
        sujetPFE: sujet._id,
      });

      setMessage("Votre candidature a été envoyée.");
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la candidature.");
    }
  };

  return (
    <div>
      <h2>Sujets PFE</h2>

      <p className="text-muted">Consultez les sujets PFE disponibles.</p>

      {message && <div className="alert alert-success">{message}</div>}

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-4">
        {sujets.length === 0 ? (
          <p>Aucun sujet disponible.</p>
        ) : (
          sujets.map((sujet) => (
            <div className="col-md-6" key={sujet._id}>
              <div className="card h-100 shadow-sm border-0">
                <div className="card-body">
                  <h5>{sujet.titre}</h5>

                  <p>{sujet.description}</p>

                  <p>
                    <strong>Entreprise : </strong>
                    {sujet.entreprise?.nom || "Non précisée"}
                  </p>

                  <strong>Compétences :</strong>

                  <div className="mt-2 mb-3">
                    {(sujet.competences || []).map((competence, index) => (
                      <span
                        key={index}
                        className="badge bg-info text-dark me-2"
                      >
                        {competence}
                      </span>
                    ))}
                  </div>

                  <button
                    className="btn btn-primary"
                    onClick={() => handlePostuler(sujet)}
                  >
                    Postuler
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default EtudiantSujets;
