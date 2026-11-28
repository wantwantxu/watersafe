import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "sys-dept",
  title: moduleConfigs["sys-dept"].title,
  list: ListPanel,
  form: FormModal,
};
