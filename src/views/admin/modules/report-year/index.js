import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "report-year",
  title: moduleConfigs["report-year"].title,
  list: ListPanel,
  form: FormModal,
};
