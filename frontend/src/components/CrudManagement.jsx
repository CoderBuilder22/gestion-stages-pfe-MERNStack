import { useEffect, useMemo, useState } from "react";

function getList(response) {
  const result = response?.data ?? response;

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.users)) return result.users;
  if (Array.isArray(result?.entreprises)) return result.entreprises;
  if (Array.isArray(result?.filieres)) return result.filieres;
  if (Array.isArray(result?.dossiers)) return result.dossiers;
  if (Array.isArray(result?.candidatures)) return result.candidatures;

  return [];
}

function getId(value) {
  if (value && typeof value === "object") {
    return value._id || "";
  }

  return value || "";
}

function getOptionLabel(option, labelKey) {
  if (typeof labelKey === "function") {
    return labelKey(option);
  }

  return (
    option?.[labelKey] ||
    option?.nom ||
    option?.titre ||
    option?.email ||
    option?.numeroInscription ||
    option?._id ||
    "-"
  );
}

function getSearchableText(value) {
  if (value === null || value === undefined) return "";

  if (Array.isArray(value)) {
    return value.map(getSearchableText).join(" ");
  }

  if (typeof value === "object") {
    return Object.values(value).map(getSearchableText).join(" ");
  }

  return String(value);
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

  const loadRelationOptions = async () => {
    const relationFields = fields.filter(
      (field) => field.type === "relation" && field.optionsApi,
    );

    if (!relationFields.length) return;

    try {
      setLoadingOptions(true);

      const results = await Promise.all(
        relationFields.map(async (field) => {
          const response = await field.optionsApi();
          return [field.name, getList(response)];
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

  const resetForm = () => {
    setFormData({});
    setEditingId(null);
    setShowForm(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleEdit = (item) => {
    const data = {};

    fields.forEach((field) => {
      let value = item[field.name];

      if (field.type === "date" && value) {
        value = new Date(value).toISOString().slice(0, 10);
      } else if (field.type === "array") {
        value = Array.isArray(value) ? value.join(", ") : "";
      } else if (field.type === "relation") {
        value = getId(value);
      } else if (value && typeof value === "object") {
        value = value._id || "";
      }

      data[field.name] = value ?? "";
    });

    setFormData(data);
    setEditingId(item._id);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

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

  const handleDelete = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cet élément ?")) {
      return;
    }

    try {
      await api.remove(id);

      if (expandedId === id) {
        setExpandedId(null);
      }

      setSuccess("Suppression effectuée avec succès.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la suppression.");
    }
  };

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return items;

    return items.filter((item) =>
      searchFields.some((field) => {
        const text = getSearchableText(item[field]);
        return text.toLowerCase().includes(query);
      }),
    );
  }, [items, search, searchFields]);

  const displayValue = (item, column) => {
    const value = item[column.name];

    if (value === null || value === undefined || value === "") {
      return "-";
    }

    if (column.render) {
      return column.render(value, item);
    }

    if (column.type === "date") {
      return new Date(value).toLocaleDateString("fr-FR");
    }

    if (Array.isArray(value)) {
      return value.join(", ");
    }

    if (typeof value === "object") {
      return (
        value.nom ||
        value.titre ||
        value.email ||
        value.numeroInscription ||
        value._id ||
        "-"
      );
    }

    return String(value);
  };

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2>{title}</h2>
          <p className="text-muted mb-0">
            Gestion et administration des données
          </p>
        </div>

        <button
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

                    {field.type === "relation" ? (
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

                        {(relationOptions[field.name] || []).map((option) => (
                          <option key={option._id} value={option._id}>
                            {getOptionLabel(option, field.optionLabel || "nom")}
                          </option>
                        ))}
                      </select>
                    ) : field.type === "select" ? (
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
                      <textarea
                        className="form-control"
                        name={field.name}
                        rows="3"
                        value={formData[field.name] ?? ""}
                        onChange={handleChange}
                        required={field.required}
                      />
                    ) : (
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
                      />
                    )}

                    {field.help && (
                      <small className="text-muted">{field.help}</small>
                    )}
                  </div>
                ))}
              </div>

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
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-body">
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
                      <>
                        <tr key={item._id}>
                          {columns.map((column) => (
                            <td key={column.name}>
                              {displayValue(item, column)}
                            </td>
                          ))}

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

                          <td>
                            <div className="d-flex gap-2">
                              <button
                                className="btn btn-sm btn-outline-primary"
                                title="Modifier"
                                onClick={() => handleEdit(item)}
                              >
                                <i className="bi bi-pencil"></i>
                              </button>

                              <button
                                className="btn btn-sm btn-outline-danger"
                                title="Supprimer"
                                onClick={() => handleDelete(item._id)}
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>

                        {renderExpandedContent && expandedId === item._id && (
                          <tr key={`${item._id}-expanded`}>
                            <td
                              colSpan={columns.length + 2}
                              className="bg-light p-3"
                            >
                              {renderExpandedContent(item)}
                            </td>
                          </tr>
                        )}
                      </>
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
