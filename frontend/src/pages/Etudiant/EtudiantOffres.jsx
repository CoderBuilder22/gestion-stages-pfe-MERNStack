import { useEffect, useState } from "react";
import { getOffres } from "../../apis/offreStage";
import "./EtudiantOffres.css";

function EtudiantOffres() {
  const [offres, setOffres] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOffres = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getOffres();

      const data = Array.isArray(response)
        ? response
        : response.data || response.offres || [];

      // Display only published offers
      setOffres(data.filter((offre) => offre.statut === "Publiee"));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Erreur lors du chargement des offres de stage.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffres();
  }, []);

  const filteredOffres = offres.filter((offre) => {
    const value = search.toLowerCase();

    return (
      (offre.titre || "").toLowerCase().includes(value) ||
      (offre.description || "").toLowerCase().includes(value) ||
      (offre.specialite || "").toLowerCase().includes(value) ||
      (offre.lieu || "").toLowerCase().includes(value) ||
      (offre.entreprise?.nom || "").toLowerCase().includes(value)
    );
  });

  return (
    <div className="etudiant-offres-page">
      <div className="etudiant-offres-header">
        <div>
          <h2>Offres de stage</h2>
          <p>Consultez les offres et postulez aux stages disponibles.</p>
        </div>

        <div className="etudiant-offres-count">
          <i className="bi bi-briefcase-fill"></i>
          {offres.length} offre(s) disponible(s)
        </div>
      </div>

      <div className="etudiant-offres-search">
        <i className="bi bi-search"></i>
        <input
          type="text"
          placeholder="Rechercher une offre, une spécialité, un lieu..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="etudiant-offres-loading">
          <div className="spinner-border text-primary"></div>
          <p>Chargement des offres...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger">
          {error}
          <button
            className="btn btn-sm btn-outline-danger ms-3"
            onClick={fetchOffres}
          >
            Réessayer
          </button>
        </div>
      ) : filteredOffres.length === 0 ? (
        <div className="etudiant-offres-empty">
          <i className="bi bi-inbox"></i>
          <h5>Aucune offre disponible</h5>
          <p>
            {search
              ? "Aucune offre ne correspond à votre recherche."
              : "Aucune offre de stage publiée pour le moment."}
          </p>
        </div>
      ) : (
        <div className="row g-4">
          {filteredOffres.map((offre) => (
            <div className="col-lg-6 col-xl-4" key={offre._id}>
              <div className="etudiant-offre-card">
                <div className="etudiant-offre-card-header">
                  <div className="etudiant-offre-icon">
                    <i className="bi bi-briefcase"></i>
                  </div>

                  <span className="etudiant-offre-status">Publiée</span>
                </div>

                <h5>{offre.titre}</h5>

                <p className="etudiant-offre-description">
                  {offre.description || "Aucune description disponible."}
                </p>

                <div className="etudiant-offre-details">
                  <p>
                    <i className="bi bi-building"></i>
                    {offre.entreprise?.nom ||
                      offre.entreprise?.raisonSociale ||
                      "Entreprise non renseignée"}
                  </p>

                  <p>
                    <i className="bi bi-bookmark"></i>
                    {offre.specialite || "Spécialité non précisée"}
                  </p>

                  <p>
                    <i className="bi bi-clock"></i>
                    {offre.duree || "Durée non précisée"}
                  </p>

                  <p>
                    <i className="bi bi-geo-alt"></i>
                    {offre.lieu || "Lieu non précisé"}
                  </p>

                  <p>
                    <i className="bi bi-calendar3"></i>
                    {offre.datePublication
                      ? new Date(offre.datePublication).toLocaleDateString(
                          "fr-FR",
                        )
                      : "-"}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default EtudiantOffres;
