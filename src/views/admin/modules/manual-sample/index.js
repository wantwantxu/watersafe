import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "manual-sample",
  title: moduleConfigs["manual-sample"].title,
  list: ListPanel,
  form: FormModal,
};
