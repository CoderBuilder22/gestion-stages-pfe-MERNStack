import CrudManagement from "../../components/CrudManagement";
import * as entrepriseApi from "../../apis/entreprise";
import { entrepriseConfig } from "./managementConfigs";

function EntrepriseManagement() {
  const api = {
    getAll: entrepriseApi.getEntreprises,
    getById: entrepriseApi.getEntrepriseById,
    create: entrepriseApi.createEntreprise,
    update: entrepriseApi.updateEntreprise,
    remove: entrepriseApi.deleteEntreprise
  };

  return <CrudManagement {...entrepriseConfig} api={api} />;
}

export default EntrepriseManagement;