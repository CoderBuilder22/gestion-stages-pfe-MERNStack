import { useEffect, useState } from "react";
import {
  getOffresEtudiant,
  getSujetsEtudiant,
  getCandidaturesEtudiant,
  getDossierEtudiant,
} from "../../apis/etudiant";

function EtudiantDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const etudiantId = user?._id || user?.id;

  const [offres, setOffres] = useState([]);
  const [sujets, setSujets] = useState([]);
  const [candidatures, setCandidatures] = useState([]);
  const [dossier, setDossier] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [offresRes, sujetsRes, candidaturesRes, dossierRes] =
          await Promise.all([
            getOffresEtudiant(),
            getSujetsEtudiant(),
            getCandidaturesEtudiant(etudiantId),
            getDossierEtudiant(etudiantId),
          ]);

        setOffres((offresRes.data || []).filter((o) => o.statut === "Publiee"));

        setSujets(
          (sujetsRes.data || []).filter((s) => s.statut === "Disponible"),
        );

        setCandidatures(candidaturesRes.data || []);
        setDossier(dossierRes);
      } catch (error) {
        console.error("Erreur dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    if (etudiantId) {
      loadDashboard();
    } else {
      setLoading(false);
    }
  }, [etudiantId]);

  if (loading) {
    return <p>Chargement du tableau de bord...</p>;
  }

  const pending = candidatures.filter((c) => c.statut === "En attente").length;

  const accepted = candidatures.filter((c) => c.statut === "Acceptee").length;

  const refused = candidatures.filter((c) => c.statut === "Refusee").length;

  return (
    <div>
      <div className="mb-4">
        <h2>
          Bienvenue {user?.prenom} {user?.nom}
        </h2>
        <p className="text-muted">
          Gérez vos stages et votre projet de fin d'études.
        </p>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-3">
          <div className="card shadow-sm border-0 p-3">
            <h6>Offres disponibles</h6>
            <h2 className="text-primary">{offres.length}</h2>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm border-0 p-3">
            <h6>Sujets PFE disponibles</h6>
            <h2 className="text-info">{sujets.length}</h2>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm border-0 p-3">
            <h6>Candidatures en attente</h6>
            <h2 className="text-warning">{pending}</h2>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm border-0 p-3">
            <h6>Candidatures acceptées</h6>
            <h2 className="text-success">{accepted}</h2>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card shadow-sm border-0 p-4">
            <h5 className="mb-3">Mes dernières candidatures</h5>

            {candidatures.length === 0 ? (
              <p className="text-muted">Aucune candidature pour le moment.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Offre / Sujet</th>
                      <th>Date</th>
                      <th>Statut</th>
                    </tr>
                  </thead>

                  <tbody>
                    {candidatures.slice(0, 5).map((c) => (
                      <tr key={c._id}>
                        <td>
                          {c.offreStage?.titre ||
                            c.sujetPFE?.titre ||
                            "Candidature"}
                        </td>

                        <td>
                          {new Date(c.dateCandidature).toLocaleDateString(
                            "fr-FR",
                          )}
                        </td>

                        <td>
                          <span
                            className={
                              c.statut === "Acceptee"
                                ? "badge bg-success"
                                : c.statut === "Refusee"
                                  ? "badge bg-danger"
                                  : "badge bg-warning text-dark"
                            }
                          >
                            {c.statut}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <small className="text-muted">
              Candidatures refusées : {refused}
            </small>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card shadow-sm border-0 p-4">
            <h5 className="mb-3">Mon dossier de stage</h5>

            {dossier ? (
              <>
                <p>
                  <strong>Statut : </strong>
                  <span className="badge bg-primary">{dossier.statut}</span>
                </p>

                <p>
                  <strong>Date de création : </strong>
                  {new Date(dossier.dateCreation).toLocaleDateString("fr-FR")}
                </p>
              </>
            ) : (
              <p className="text-muted">Aucun dossier de stage disponible.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default EtudiantDashboard;
