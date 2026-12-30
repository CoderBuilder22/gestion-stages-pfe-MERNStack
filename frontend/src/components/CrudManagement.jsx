import { Fragment, useEffect, useMemo, useState } from "react";

// GET LIST FROM API RESPONSE
function getList(response) {
  const result = response?.data ?? response;

  if (Array.isArray(result)) return result;

  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.users)) return result.users;
  if (Array.isArray(result?.entreprises)) return result.entreprises;
  if (Array.isArray(result?.filieres)) return result.filieres;
  if (Array.isArray(result?.dossiers)) return result.dossiers;
  if (Array.isArray(result?.candidatures)) return result.candidatures;
  if (Array.isArray(result?.participants)) return result.participants;
  if (Array.isArray(result?.soutenances)) return result.soutenances;

  if (Array.isArray(result?.results)) return result.results;

  return [];
}

// GET ID
function getId(value) {
  if (value && typeof value === "object") {
    return value._id || value.id || "";
  }

  return value || "";
}

// GET USER ROLE
function getUserRole(user) {
  if (!user || typeof user !== "object") return "";

  const role = user.role;

  return (
    user.type ||
    (typeof role === "string" ? role : "") ||
    role?.nom ||
    role?.name ||
    role?.label ||
    user.roleName ||
    user.role?.type ||
    ""
  );
}

// GET USER FULL NAME
function getUserFullName(user) {
  if (!user || typeof user !== "object") return "";

  const fullName = [user.nom, user.prenom].filter(Boolean).join(" ").trim();

  return fullName || user.name || user.username || user.email || "";
}

// CHECK IF OBJECT IS A USER
function isUser(option) {
  if (!option || typeof option !== "object") return false;

  return (
    "nom" in option ||
    "prenom" in option ||
    "type" in option ||
    "role" in option ||
    "numeroInscription" in option
  );
}

// GET OPTION LABEL
function getOptionLabel(option, labelKey) {
  if (!option) return "Participant inconnu";

  // USER LABEL: ROLE HAS PRIORITY OVER CUSTOM LABEL
  if (isUser(option)) {
    const name = getUserFullName(option);
    const role = getUserRole(option);

    return `${name || "Nom non renseigné"} (${role || "Rôle non défini"})`;
  }

  // CUSTOM LABEL FOR OTHER RELATIONS
  if (typeof labelKey === "function") {
    const customLabel = labelKey(option);

    if (customLabel) return customLabel;
  }

  if (typeof labelKey === "string" && option[labelKey]) {
    return option[labelKey];
  }

  return (
    option.nom ||
    option.titre ||
    option.email ||
    option.numeroInscription ||
    option._id ||
    "Non renseigné"
  );
}

// SEARCHABLE TEXT
function getSearchableText(value) {
  if (value === null || value === undefined) return "";

  if (Array.isArray(value)) {
    return value.map(getSearchableText).join(" ");
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .filter(([key]) => key !== "__v")
      .map(([key, val]) => {
        if (key === "role") {
          return getUserRole(value);
        }

        return getSearchableText(val);
      })
      .join(" ");
  }

  return String(value);
}

// DISPLAY POPULATED RELATIONS
function getRelationDisplay(value) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  if (typeof value !== "object") {
    return String(value);
  }

  if (isUser(value)) {
    const name = getUserFullName(value);
    const role = getUserRole(value);

    return role ? `${name} (${role})` : name || "-";
  }

  return (
    value.nom ||
    value.titre ||
    value.email ||
    value.numeroInscription ||
    value._id ||
    "-"
  );
}

function CrudManagement({
  title,
  api,
  fields,
  columns,
  searchFields = [],
  renderExpandedContent,
}) {
  const [items, setItems] = useState([]);
  const [formData, setFormData] = useState({});
  const [relationOptions, setRelationOptions] = useState({});

  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [expandedId, setExpandedId] = useState(null);

  // LOAD DATA
  const loadData = async () => {
    try {
      setLoading(true);

      const response = await api.getAll();

      setItems(getList(response));
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors du chargement.");
    } finally {
      setLoading(false);
    }
  };

  // LOAD RELATION OPTIONS
  const loadRelationOptions = async () => {
    const relationFields = fields.filter(
      (field) =>
        (field.type === "relation" || field.type === "relation-multiple") &&
        field.optionsApi,
    );

    if (!relationFields.length) return;

    try {
      setLoadingOptions(true);

      const results = await Promise.all(
        relationFields.map(async (field) => {
          const response = await field.optionsApi();

          let options = getList(response);

          if (typeof field.optionsFilter === "function") {
            options = options.filter(field.optionsFilter);
          }

          return [field.name, options];
        }),
      );

      setRelationOptions(Object.fromEntries(results));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Erreur lors du chargement des listes de sélection.",
      );
    } finally {
      setLoadingOptions(false);
    }
  };

  useEffect(() => {
    loadData();
    loadRelationOptions();
  }, []);

  // RESET FORM
  const resetForm = () => {
    setFormData({});
    setEditingId(null);
    setShowForm(false);
  };

  // INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // MULTIPLE RELATION CHANGE
  const handleMultipleRelationChange = (fieldName, selectedValues) => {
    setFormData((previous) => ({
      ...previous,
      [fieldName]: selectedValues,
    }));
  };

  // EDIT
  const handleEdit = (item) => {
    const data = {};

    fields.forEach((field) => {
      let value = item[field.name];

      if (field.type === "date" && value) {
        const date = new Date(value);

        value = Number.isNaN(date.getTime())
          ? ""
          : date.toISOString().slice(0, 10);
      } else if (field.type === "array") {
        value = Array.isArray(value) ? value.join(", ") : "";
      } else if (field.type === "relation") {
        value = getId(value);
      } else if (field.type === "relation-multiple") {
        value = Array.isArray(value) ? value.map(getId).filter(Boolean) : [];
      } else if (value && typeof value === "object") {
        value = getId(value);
      }

      data[field.name] = value ?? "";
    });

    setFormData(data);
    setEditingId(item._id);

    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const data = {};

      fields.forEach((field) => {
        let value = formData[field.name];

        if (field.type === "array") {
          value = value
            ? value
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean)
            : [];
        }

        if (field.type === "relation") {
          value = getId(value);
        }

        if (field.type === "relation-multiple") {
          value = Array.isArray(value) ? value.map(getId).filter(Boolean) : [];
        }

        if (field.type === "number" && value !== "") {
          value = Number(value);
        }

        if (value !== "" && value !== undefined) {
          data[field.name] = value;
        }
      });

      const isEditing = Boolean(editingId);

      if (isEditing) {
        await api.update(editingId, data);
      } else {
        await api.create(data);
      }

      resetForm();

      await loadData();

      setSuccess(
        isEditing
          ? "Modification effectuée avec succès."
          : "Ajout effectué avec succès.",
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Une erreur est survenue.",
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE
  const handleDelete = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cet élément ?")) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.remove(id);

      if (expandedId === id) {
        setExpandedId(null);
      }

      await loadData();

      setSuccess("Suppression effectuée avec succès.");
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la suppression.");
    }
  };

  // SEARCH
  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return items;

    return items.filter((item) =>
      searchFields.some((field) => {
        const value = getSearchableText(item[field]);

        return value.toLowerCase().includes(query);
      }),
    );
  }, [items, search, searchFields]);

  // TABLE DISPLAY
  const displayValue = (item, column) => {
    const value = item[column.name];

    if (value === null || value === undefined || value === "") {
      return "-";
    }

    if (column.render) {
      return column.render(value, item);
    }

    if (column.type === "date") {
      const date = new Date(value);

      return Number.isNaN(date.getTime())
        ? "-"
        : date.toLocaleDateString("fr-FR");
    }

    if (column.type === "role") {
      return (
        getUserRole(typeof value === "object" ? value : { type: value }) || "-"
      );
    }

    if (Array.isArray(value)) {
      return value.map(getRelationDisplay).join(", ");
    }

    if (typeof value === "object") {
      return getRelationDisplay(value);
    }

    return String(value);
  };

  return (
    <div className="container-fluid p-4">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2>{title}</h2>

          <p className="text-muted mb-0">
            Gestion et administration des données
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            resetForm();
            setError("");
            setSuccess("");
            setShowForm(true);
          }}
        >
          <i className="bi bi-plus-lg me-2"></i>
          Ajouter
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="alert alert-danger alert-dismissible">
          {error}

          <button
            type="button"
            className="btn-close"
            onClick={() => setError("")}
          ></button>
        </div>
      )}

      {/* SUCCESS */}
      {success && (
        <div className="alert alert-success alert-dismissible">
          {success}

          <button
            type="button"
            className="btn-close"
            onClick={() => setSuccess("")}
          ></button>
        </div>
      )}

      {/* FORM */}
      {showForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white py-3">
            <h5 className="mb-0">
              {editingId ? "Modifier" : "Ajouter"} : {title}
            </h5>
          </div>

          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                {fields.map((field) => (
                  <div
                    className={field.fullWidth ? "col-12" : "col-md-6"}
                    key={field.name}
                  >
                    <label className="form-label">
                      {field.label}

                      {field.required && (
                        <span className="text-danger"> *</span>
                      )}
                    </label>

                    {/* MULTIPLE RELATION */}
                    {field.type === "relation-multiple" ? (
                      <>
                        <select
                          className="form-select"
                          name={field.name}
                          multiple
                          size="6"
                          value={formData[field.name] || []}
                          onChange={(e) => {
                            const selectedValues = Array.from(
                              e.target.selectedOptions,
                              (option) => option.value,
                            );

                            handleMultipleRelationChange(
                              field.name,
                              selectedValues,
                            );
                          }}
                          disabled={loadingOptions}
                          required={field.required}
                        >
                          {(relationOptions[field.name] || []).map((option) => {
                            const id = getId(option);

                            if (!id) return null;

                            return (
                              <option key={id} value={id}>
                                {getOptionLabel(
                                  option,
                                  field.optionLabel || "nom",
                                )}
                              </option>
                            );
                          })}
                        </select>

                        <small className="text-muted">
                          {loadingOptions
                            ? "Chargement des participants..."
                            : `${(formData[field.name] || []).length} participant(s) sélectionné(s). Maintenez Ctrl pour sélectionner plusieurs participants.`}
                        </small>
                      </>
                    ) : field.type === "relation" ? (
                      /* SINGLE RELATION */
                      <select
                        className="form-select"
                        name={field.name}
                        value={formData[field.name] ?? ""}
                        onChange={handleChange}
                        required={field.required}
                        disabled={loadingOptions}
                      >
                        <option value="">
                          {loadingOptions ? "Chargement..." : "Sélectionner"}
                        </option>

                        {(relationOptions[field.name] || []).map((option) => {
                          const id = getId(option);

                          if (!id) return null;

                          return (
                            <option key={id} value={id}>
                              {getOptionLabel(
                                option,
                                field.optionLabel || "nom",
                              )}
                            </option>
                          );
                        })}
                      </select>
                    ) : field.type === "select" ? (
                      /* SELECT */
                      <select
                        className="form-select"
                        name={field.name}
                        value={formData[field.name] ?? ""}
                        onChange={handleChange}
                        required={field.required}
                      >
                        <option value="">Sélectionner</option>

                        {(field.options || []).map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : field.type === "textarea" ? (
                      /* TEXTAREA */
                      <textarea
                        className="form-control"
                        name={field.name}
                        rows="3"
                        value={formData[field.name] ?? ""}
                        onChange={handleChange}
                        required={field.required}
                      />
                    ) : (
                      /* INPUT */
                      <input
                        className="form-control"
                        type={
                          field.type === "array" ? "text" : field.type || "text"
                        }
                        name={field.name}
                        value={formData[field.name] ?? ""}
                        onChange={handleChange}
                        placeholder={
                          field.placeholder ||
                          (field.type === "array"
                            ? "Séparer les valeurs par des virgules"
                            : "")
                        }
                        required={field.required}
                        min={field.min}
                        max={field.max}
                      />
                    )}

                    {field.help && (
                      <small className="text-muted">{field.help}</small>
                    )}
                  </div>
                ))}
              </div>

              {/* BUTTONS */}
              <div className="d-flex gap-2 mt-4">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving || loadingOptions}
                >
                  {saving
                    ? "Enregistrement..."
                    : editingId
                      ? "Enregistrer les modifications"
                      : "Ajouter"}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TABLE */}
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          {/* SEARCH */}
          <div className="row mb-3">
            <div className="col-md-5">
              <input
                type="search"
                className="form-control"
                placeholder="Rechercher..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="col-md-7 text-md-end mt-2 mt-md-0">
              <span className="text-muted">
                {filteredItems.length} résultat(s)
              </span>
            </div>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="text-center p-4">
              <div className="spinner-border text-primary"></div>

              <p className="mt-2">Chargement...</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    {columns.map((column) => (
                      <th key={column.name}>{column.label}</th>
                    ))}

                    {renderExpandedContent && <th>Documents</th>}

                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredItems.length === 0 ? (
                    <tr>
                      <td
                        colSpan={
                          columns.length + 1 + (renderExpandedContent ? 1 : 0)
                        }
                        className="text-center py-4"
                      >
                        Aucun résultat trouvé.
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map((item) => (
                      <Fragment key={item._id}>
                        <tr>
                          {columns.map((column) => (
                            <td key={column.name}>
                              {displayValue(item, column)}
                            </td>
                          ))}

                          {/* DOCUMENTS */}
                          {renderExpandedContent && (
                            <td>
                              <button
                                type="button"
                                className={`btn btn-sm ${
                                  expandedId === item._id
                                    ? "btn-primary"
                                    : "btn-outline-primary"
                                }`}
                                onClick={() =>
                                  setExpandedId(
                                    expandedId === item._id ? null : item._id,
                                  )
                                }
                              >
                                <i className="bi bi-folder2-open me-1"></i>

                                {expandedId === item._id
                                  ? "Fermer"
                                  : "Documents"}
                              </button>
                            </td>
                          )}

                          {/* ACTIONS */}
                          <td>
                            <div className="d-flex gap-2">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary"
                                title="Modifier"
                                onClick={() => handleEdit(item)}
                              >
                                <i className="bi bi-pencil"></i>
                              </button>

                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                title="Supprimer"
                                onClick={() => handleDelete(item._id)}
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* EXPANDED CONTENT */}
                        {renderExpandedContent && expandedId === item._id && (
                          <tr>
                            <td
                              colSpan={columns.length + 2}
                              className="bg-light p-3"
                            >
                              {renderExpandedContent(item)}
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    ))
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

export default CrudManagement;
