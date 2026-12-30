import { useEffect, useState } from "react";
import {
  getEvaluationsByEvaluateur,
  saveEvaluation,
} from "../../apis/evaluation";
import "./EvaluationJury.css";

function EvaluationJury() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const evaluateurId = user?._id || user?.id;

  const [soutenances, setSoutenances] = useState([]);
  const [notes, setNotes] = useState({});
  const [appreciations, setAppreciations] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getId = (value) =>
    value && typeof value === "object" ? value._id : value;

  const fetchEvaluations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getEvaluationsByEvaluateur(evaluateurId);

      const list = response.soutenances || [];

      setSoutenances(list);

      const initialNotes = {};
      const initialAppreciations = {};

      list.forEach((soutenance) => {
        const evaluation = soutenance.evaluationPersonnelle;

        initialNotes[soutenance._id] =
          evaluation?.note !== undefined ? String(evaluation.note) : "";

        initialAppreciations[soutenance._id] = evaluation?.appreciation || "";
      });

      setNotes(initialNotes);
      setAppreciations(initialAppreciations);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Erreur lors du chargement des soutenances.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (evaluateurId) {
      fetchEvaluations();
    } else {
      setError("Utilisateur non connecté.");
      setLoading(false);
    }
  }, [evaluateurId]);

  const handleSubmit = async (e, soutenance) => {
    e.preventDefault();

    const note = notes[soutenance._id];

    if (
      note === "" ||
      note === undefined ||
      !Number.isFinite(Number(note)) ||
      Number(note) < 0 ||
      Number(note) > 20
    ) {
      setError("Veuillez saisir une note entre 0 et 20.");
      return;
    }

    try {
      setSaving(soutenance._id);
      setError("");
      setSuccess("");

      const response = await saveEvaluation({
        soutenanceId: soutenance._id,
        evaluateurId,
        note: Number(note),
        appreciation: appreciations[soutenance._id] || "",
      });

      setSuccess(
        `${response.message} Moyenne finale de l'étudiant : ${
          response.noteFinale ?? "Non disponible"
        } / 20.`,
      );

      await fetchEvaluations();
    } catch (err) {
      setError(
        err.response?.data?.message || "Erreur lors de l'enregistrement.",
      );
    } finally {
      setSaving("");
    }
  };

  if (loading) {
    return (
      <div className="evaluation-loading">
        <div className="spinner-border text-primary"></div>
        <p>Chargement des soutenances...</p>
      </div>
    );
  }

  return (
    <div className="evaluation-page">
      <div className="evaluation-header">
        <div>
          <h2>Évaluation des étudiants</h2>
          <p>
            Consultez vos soutenances et attribuez une note aux étudiants que
            vous évaluez.
          </p>
        </div>

        <button
          className="btn btn-outline-primary"
          onClick={fetchEvaluations}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise me-2"></i>
          Actualiser
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {success && <div className="alert alert-success">{success}</div>}

      <div className="evaluation-summary">
        <div className="evaluation-summary-icon">
          <i className="bi bi-clipboard-check"></i>
        </div>

        <div>
          <h3>{soutenances.length}</h3>
          <p>Soutenances attribuées</p>
        </div>
      </div>

      {soutenances.length === 0 ? (
        <div className="evaluation-empty">
          <i className="bi bi-inbox"></i>
          <h5>Aucune soutenance attribuée</h5>
          <p>Vous n'êtes actuellement membre du jury d'aucune soutenance.</p>
        </div>
      ) : (
        <div className="evaluation-list">
          {soutenances.map((soutenance) => {
            const etudiant = soutenance.dossierStage?.etudiant;
            const evaluation = soutenance.evaluationPersonnelle;

            return (
              <div className="evaluation-card" key={soutenance._id}>
                <div className="evaluation-card-header">
                  <div>
                    <h5>
                      {etudiant
                        ? `${etudiant.prenom} ${etudiant.nom}`
                        : "Étudiant introuvable"}
                    </h5>

                    <p>
                      <i className="bi bi-envelope me-2"></i>
                      {etudiant?.email || "-"}
                    </p>

                    <p>
                      <i className="bi bi-card-text me-2"></i>
                      Inscription : {etudiant?.numeroInscription || "-"}
                    </p>
                  </div>

                  <span
                    className={`badge ${
                      evaluation ? "bg-success" : "bg-warning text-dark"
                    }`}
                  >
                    {evaluation ? "Évalué" : "Non évalué"}
                  </span>
                </div>

                <div className="evaluation-info">
                  <div>
                    <i className="bi bi-calendar-event"></i>
                    <span>
                      {soutenance.date
                        ? new Date(soutenance.date).toLocaleDateString("fr-FR")
                        : "-"}
                    </span>
                  </div>

                  <div>
                    <i className="bi bi-clock"></i>
                    <span>{soutenance.heure}</span>
                  </div>

                  <div>
                    <i className="bi bi-geo-alt"></i>
                    <span>{soutenance.salle}</span>
                  </div>
                </div>

                <div className="evaluation-card-footer">
                  <span>
                    <i className="bi bi-people me-2"></i>
                    {soutenance.nombreEvaluations || 0} évaluation(s)
                    enregistrée(s)
                  </span>

                  {evaluation && (
                    <strong>Votre note : {evaluation.note}/20</strong>
                  )}
                </div>

                <form
                  onSubmit={(e) => handleSubmit(e, soutenance)}
                  className="evaluation-form"
                >
                  <h6>
                    {evaluation
                      ? "Modifier votre évaluation"
                      : "Nouvelle évaluation"}
                  </h6>

                  <div className="mb-3">
                    <label className="form-label">Note sur 20</label>

                    <input
                      type="number"
                      className="form-control"
                      min="0"
                      max="20"
                      step="0.25"
                      value={notes[soutenance._id] ?? ""}
                      onChange={(e) =>
                        setNotes((prev) => ({
                          ...prev,
                          [soutenance._id]: e.target.value,
                        }))
                      }
                      placeholder="Exemple : 16.5"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Appréciation</label>

                    <textarea
                      className="form-control"
                      rows="3"
                      value={appreciations[soutenance._id] ?? ""}
                      onChange={(e) =>
                        setAppreciations((prev) => ({
                          ...prev,
                          [soutenance._id]: e.target.value,
                        }))
                      }
                      placeholder="Saisissez votre appréciation..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={saving === soutenance._id}
                  >
                    {saving === soutenance._id ? (
                      "Enregistrement..."
                    ) : (
                      <>
                        <i className="bi bi-save me-2"></i>
                        {evaluation
                          ? "Modifier l'évaluation"
                          : "Enregistrer l'évaluation"}
                      </>
                    )}
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default EvaluationJury;
