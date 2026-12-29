import { useEffect, useMemo, useState } from "react";

import { getCandidatures, updateCandidature } from "../../apis/candidature";

import { getOffres } from "../../apis/offreStage";

function getList(response) {
  const result = response?.data ?? response;

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.candidatures)) return result.candidatures;

  return [];
}

function getId(value) {
  if (!value) return "";
  return typeof value === "object" ? value._id : value;
}

function TuteurCandidatures() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [candidatures, setCandidatures] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tous");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);

      const [offresResponse, candidaturesResponse] = await Promise.all([
        getOffres(),
        getCandidatures(),
      ]);

      const allOffres = getList(offresResponse);
      const allCandidatures = getList(candidaturesResponse);

      const myOffreIds = allOffres
        .filter((offre) => getId(offre.tuteur) === user?.id)
        .map((offre) => offre._id);

      const myCandidatures = allCandidatures.filter((candidature) =>
        myOffreIds.includes(getId(candidature.offreStage)),
      );

      setCandidatures(myCandidatures);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Erreur lors du chargement des candidatures.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const handleDecision = async (candidature, statut) => {
    const message =
      statut === "Acceptee"
        ? "Voulez-vous accepter cette candidature ?"
        : "Voulez-vous refuser cette candidature ?";

    if (!window.confirm(message)) return;

    try {
      setError("");
      setSuccess("");

      await updateCandidature(candidature._id, {
        statut,
        decision:
          statut === "Acceptee"
            ? "Candidature acceptée par le tuteur."
            : "Candidature refusée par le tuteur.",
      });

      await loadData();

      setSuccess(
        statut === "Acceptee"
          ? "Candidature acceptée avec succès."
          : "Candidature refusée avec succès.",
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Erreur lors de la mise à jour de la candidature.",
      );
    }
  };

  const filteredCandidatures = useMemo(() => {
    const query = search.trim().toLowerCase();

    return candidatures.filter((candidature) => {
      const etudiant = candidature.etudiant;
      const offre = candidature.offreStage;

      const searchableText = [
        etudiant?.nom,
        etudiant?.prenom,
        etudiant?.email,
        offre?.titre,
        candidature.statut,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(query);

      const matchesStatus =
        statusFilter === "Tous" || candidature.statut === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [candidatures, search, statusFilter]);

  const pendingCount = candidatures.filter(
    (item) => item.statut === "En attente",
  ).length;

  const acceptedCount = candidatures.filter(
    (item) => item.statut === "Acceptee",
  ).length;

  const refusedCount = candidatures.filter(
    (item) => item.statut === "Refusee",
  ).length;

  return (
    <div className="container-fluid">
      {/* HEADER */}

      <div className="mb-4">
        <h2 className="fw-bold">Candidatures reçues</h2>

        <p className="text-muted mb-0">
          Consultez et gérez les candidatures de vos offres de stage.
        </p>
      </div>

      {/* ALERTS */}

      {error && <div className="alert alert-danger">{error}</div>}

      {success && <div className="alert alert-success">{success}</div>}

      {/* STATISTICS */}

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <p className="text-muted mb-1">En attente</p>

                  <h3 className="fw-bold text-warning">{pendingCount}</h3>
                </div>

                <i className="bi bi-clock-history fs-2 text-warning"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <p className="text-muted mb-1">Acceptées</p>

                  <h3 className="fw-bold text-success">{acceptedCount}</h3>
                </div>

                <i className="bi bi-check-circle fs-2 text-success"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <p className="text-muted mb-1">Refusées</p>

                  <h3 className="fw-bold text-danger">{refusedCount}</h3>
                </div>

                <i className="bi bi-x-circle fs-2 text-danger"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TABLE */}

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row g-3 mb-4">
            <div className="col-md-5">
              <input
                type="search"
                className="form-control"
                placeholder="Rechercher un étudiant ou une offre..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="col-md-4">
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="Tous">Tous les statuts</option>
                <option value="En attente">En attente</option>
                <option value="Acceptee">Acceptée</option>
                <option value="Refusee">Refusée</option>
              </select>
            </div>

            <div className="col-md-3 text-md-end">
              <span className="text-muted">
                {filteredCandidatures.length} candidature(s)
              </span>
            </div>
          </div>

          {loading ? (
            <div className="text-center p-4">
              <div className="spinner-border text-primary"></div>
              <p className="mt-2">Chargement des candidatures...</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Étudiant</th>
                    <th>Email</th>
                    <th>Offre de stage</th>
                    <th>Date</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCandidatures.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-4">
                        Aucune candidature trouvée.
                      </td>
                    </tr>
                  ) : (
                    filteredCandidatures.map((candidature) => {
                      const etudiant = candidature.etudiant;
                      const isPending = candidature.statut === "En attente";

                      return (
                        <tr key={candidature._id}>
                          <td className="fw-semibold">
                            {etudiant
                              ? `${etudiant.prenom} ${etudiant.nom}`
                              : "-"}
                          </td>

                          <td>{etudiant?.email || "-"}</td>

                          <td>{candidature.offreStage?.titre || "-"}</td>

                          <td>
                            {candidature.dateCandidature
                              ? new Date(
                                  candidature.dateCandidature,
                                ).toLocaleDateString("fr-FR")
                              : "-"}
                          </td>

                          <td>
                            <span
                              className={`badge ${
                                candidature.statut === "Acceptee"
                                  ? "bg-success"
                                  : candidature.statut === "Refusee"
                                    ? "bg-danger"
                                    : "bg-warning text-dark"
                              }`}
                            >
                              {candidature.statut}
                            </span>
                          </td>

                          <td>
                            {isPending ? (
                              <div className="d-flex gap-2">
                                <button
                                  className="btn btn-sm btn-success"
                                  title="Accepter"
                                  onClick={() =>
                                    handleDecision(candidature, "Acceptee")
                                  }
                                >
                                  <i className="bi bi-check-lg"></i>
                                </button>

                                <button
                                  className="btn btn-sm btn-danger"
                                  title="Refuser"
                                  onClick={() =>
                                    handleDecision(candidature, "Refusee")
                                  }
                                >
                                  <i className="bi bi-x-lg"></i>
                                </button>
                              </div>
                            ) : (
                              <span className="text-muted">Décision prise</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TuteurCandidatures;
