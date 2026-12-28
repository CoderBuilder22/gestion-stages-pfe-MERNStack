import CrudManagement from "../../components/CrudManagement";
import * as candidatureApi from "../../apis/candidature";
import { candidatureConfig } from "./managementConfigs";

function CandidatureManagement() {
  const api = {
    getAll: candidatureApi.getCandidatures,
    getById: candidatureApi.getCandidatureById,
    create: candidatureApi.createCandidature,
    update: candidatureApi.updateCandidature,
    remove: candidatureApi.deleteCandidature
  };

  return <CrudManagement {...candidatureConfig} api={api} />;
}

export default CandidatureManagement;