import { useEffect, useState } from "react";
import { getAdminDashboard } from "../../apis/utilisateur";

function AdminDashboard() {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await getAdminDashboard();

        setStatistics(data.statistics);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Impossible de charger les statistiques du tableau de bord.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="container mt-4">Chargement du tableau de bord...</div>
    );
  }

  if (error) {
    return <div className="alert alert-danger m-4">{error}</div>;
  }

  const cards = [
    {
      title: "Étudiants",
      value: statistics.totalEtudiants,
      icon: "bi-people",
      color: "#0d6efd",
    },
    {
      title: "Enseignants",
      value: statistics.totalEnseignants,
      icon: "bi-person-video3",
      color: "#198754",
    },
    {
      title: "Entreprises",
      value: statistics.totalEntreprises,
      icon: "bi-building",
      color: "#6f42c1",
    },
    {
      title: "Offres de stage",
      value: statistics.totalOffres,
      icon: "bi-briefcase",
      color: "#fd7e14",
    },
    {
      title: "Sujets PFE",
      value: statistics.totalSujets,
      icon: "bi-journal-text",
      color: "#20a39e",
    },
    {
      title: "Candidatures",
      value: statistics.totalCandidatures,
      icon: "bi-file-earmark-text",
      color: "#dc3545",
    },
  ];

  return (
    <div className="container-fluid p-4">
      <div className="mb-4">
        <h2>Tableau de bord administrateur</h2>

        <p className="text-muted">
          Vue d'ensemble de la gestion des stages et des PFE
        </p>
      </div>

      <div className="row g-4">
        {cards.map((card, index) => (
          <div className="col-md-6 col-xl-4" key={index}>
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body d-flex align-items-center">
                <div
                  className="rounded p-3 me-3 text-white"
                  style={{ backgroundColor: card.color }}
                >
                  <i className={`bi ${card.icon} fs-3`}></i>
                </div>

                <div>
                  <h6 className="text-muted mb-1">{card.title}</h6>

                  <h3 className="fw-bold mb-0">{card.value}</h3>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4 mt-2">
        <div className="col-md-6">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h5>État des candidatures</h5>

              <hr />

              <p>
                En attente :
                <strong className="float-end">
                  {statistics.candidaturesEnAttente}
                </strong>
              </p>

              <p>
                Acceptées :
                <strong className="float-end text-success">
                  {statistics.candidaturesAcceptees}
                </strong>
              </p>

              <p>
                Refusées :
                <strong className="float-end text-danger">
                  {statistics.candidaturesRefusees}
                </strong>
              </p>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h5>Autres statistiques</h5>

              <hr />

              <p>
                Tuteurs :
                <strong className="float-end">{statistics.totalTuteurs}</strong>
              </p>

              <p>
                Soutenances planifiées :
                <strong className="float-end">
                  {statistics.soutenancesPlanifiees}
                </strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
