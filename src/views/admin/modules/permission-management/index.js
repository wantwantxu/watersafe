import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "permission-management",
  title: moduleConfigs["permission-management"].title,
  list: ListPanel,
  form: FormModal,
};
