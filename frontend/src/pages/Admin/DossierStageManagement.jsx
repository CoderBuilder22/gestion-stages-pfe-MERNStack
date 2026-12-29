import CrudManagement from "../../components/CrudManagement";
import * as dossierStageApi from "../../apis/dossierStage";
import { dossierStageConfig } from "./managementConfigs";

function DossierStageManagement() {
  const api = {
    getAll: dossierStageApi.getDossiers,
    getById: dossierStageApi.getDossierById,
    create: dossierStageApi.createDossier,
    update: dossierStageApi.updateDossier,
    remove: dossierStageApi.deleteDossier,
  };

  return <CrudManagement {...dossierStageConfig} api={api} />;
}

export default DossierStageManagement;
