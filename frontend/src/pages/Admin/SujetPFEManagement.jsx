import CrudManagement from "../../components/CrudManagement";
import * as sujetApi from "../../apis/sujetPFE";
import { sujetConfig } from "./managementConfigs";

function SujetPFEManagement() {
  const api = {
    getAll: sujetApi.getSujets,
    getById: sujetApi.getSujetById,
    create: sujetApi.createSujet,
    update: sujetApi.updateSujet,
    remove: sujetApi.deleteSujet
  };

  return <CrudManagement {...sujetConfig} api={api} />;
}

export default SujetPFEManagement;