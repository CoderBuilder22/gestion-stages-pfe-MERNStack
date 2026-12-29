import { useEffect, useState } from "react";
import { getCandidaturesEtudiant } from "../../apis/etudiant";

function EtudiantCandidatures() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const etudiantId = user?._id || user?.id;

  const [candidatures, setCandidatures] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCandidatures = async () => {
      try {
        const response = await getCandidaturesEtudiant(etudiantId);

        setCandidatures(response.data || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (etudiantId) loadCandidatures();
    else setLoading(false);
  }, [etudiantId]);

  const getBadge = (statut) => {
    switch (statut) {
      case "Acceptee":
        return "bg-success";

      case "Refusee":
        return "bg-danger";

      default:
        return "bg-warning text-dark";
    }
  };

  if (loading) return <p>Chargement...</p>;

  return (
    <div>
      <h2>Mes candidatures</h2>

      <p className="text-muted">Suivez l'état de vos candidatures.</p>

      <div className="card border-0 shadow-sm p-3">
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Offre / Sujet PFE</th>
                <th>Date</th>
                <th>Statut</th>
              </tr>
            </thead>

            <tbody>
              {candidatures.map((c) => (
                <tr key={c._id}>
                  <td>{c._id.slice(-6).toUpperCase()}</td>

                  <td>
                    {c.offreStage?.titre || c.sujetPFE?.titre || "Non précisé"}
                  </td>

                  <td>
                    {new Date(c.dateCandidature).toLocaleDateString("fr-FR")}
                  </td>

                  <td>
                    <span className={`badge ${getBadge(c.statut)}`}>
                      {c.statut}
                    </span>
                  </td>
                </tr>
              ))}

              {candidatures.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center">
                    Aucune candidature trouvée.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default EtudiantCandidatures;
