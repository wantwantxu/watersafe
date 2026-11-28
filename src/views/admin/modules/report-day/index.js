import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "report-day",
  title: moduleConfigs["report-day"].title,
  list: ListPanel,
  form: FormModal,
};
