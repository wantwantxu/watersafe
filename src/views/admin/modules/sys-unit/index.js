import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "sys-unit",
  title: moduleConfigs["sys-unit"].title,
  list: ListPanel,
  form: FormModal,
};
