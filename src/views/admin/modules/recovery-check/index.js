import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "recovery-check",
  title: moduleConfigs["recovery-check"].title,
  list: ListPanel,
  form: FormModal,
};
