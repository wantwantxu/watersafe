import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "report-month",
  title: moduleConfigs["report-month"].title,
  list: ListPanel,
  form: FormModal,
};
