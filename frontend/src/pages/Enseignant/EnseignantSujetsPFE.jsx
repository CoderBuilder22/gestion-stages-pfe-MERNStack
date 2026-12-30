import { useEffect, useState } from "react";
import { getSujetsEnseignant } from "../../apis/sujetPFE";
import "./EnseignantSujetsPFE.css";

function EnseignantSujetsPFE() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const enseignantId = user?._id || user?.id;

  const [sujets, setSujets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchSujets();
  }, [enseignantId]);

  const fetchSujets = async () => {
    try {
      setLoading(true);
      setError("");

      if (!enseignantId) {
        throw new Error("Identifiant enseignant introuvable.");
      }

      const response = await getSujetsEnseignant(enseignantId);

      setSujets(response.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Erreur lors du chargement des sujets.",
      );
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (statut) => {
    switch (statut) {
      case "Disponible":
        return "available";
      case "Propose":
        return "proposed";
      case "Attribue":
        return "assigned";
      case "Archive":
        return "archived";
      default:
        return "";
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-2">Chargement des sujets PFE...</p>
      </div>
    );
  }

  return (
    <div className="enseignant-sujets-page">
      <div className="enseignant-sujets-header">
        <div>
          <h2>Mes sujets PFE</h2>
          <p>Consultez les sujets PFE qui vous sont attribués.</p>
        </div>

        <button className="btn btn-primary" onClick={fetchSujets}>
          <i className="bi bi-arrow-clockwise me-2"></i>
          Actualiser
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="enseignant-sujets-count">
        <i className="bi bi-journal-text"></i>
        <div>
          <h3>{sujets.length}</h3>
          <span>Sujets PFE associés</span>
        </div>
      </div>

      {sujets.length === 0 ? (
        <div className="enseignant-sujets-empty">
          <i className="bi bi-folder2-open"></i>
          <h5>Aucun sujet PFE</h5>
          <p>Aucun sujet ne vous est actuellement attribué.</p>
        </div>
      ) : (
        <div className="row g-4">
          {sujets.map((sujet) => (
            <div className="col-lg-6" key={sujet._id}>
              <div className="enseignant-sujet-card">
                <div className="d-flex justify-content-between align-items-start gap-2">
                  <h5>{sujet.titre}</h5>

                  <span
                    className={`sujet-status ${getStatusClass(sujet.statut)}`}
                  >
                    {sujet.statut}
                  </span>
                </div>

                <p className="sujet-description">
                  {sujet.description || "Aucune description disponible."}
                </p>

                <div className="sujet-information">
                  <p>
                    <i className="bi bi-building"></i>
                    <strong>Entreprise :</strong> {sujet.entreprise?.nom || "-"}
                  </p>

                  <p>
                    <i className="bi bi-diagram-3"></i>
                    <strong>Filière :</strong> {sujet.filiere?.nom || "-"}
                  </p>

                  <p>
                    <i className="bi bi-calendar-event"></i>
                    <strong>Campagne :</strong> {sujet.campagne?.nom || "-"}
                  </p>
                </div>

                <div className="sujet-competences">
                  <strong>Compétences :</strong>

                  <div className="d-flex flex-wrap gap-2 mt-2">
                    {sujet.competences?.length ? (
                      sujet.competences.map((competence, index) => (
                        <span key={index}>{competence}</span>
                      ))
                    ) : (
                      <small>Aucune compétence renseignée.</small>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default EnseignantSujetsPFE;
