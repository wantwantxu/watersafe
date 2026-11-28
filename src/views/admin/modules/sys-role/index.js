import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "sys-role",
  title: moduleConfigs["sys-role"].title,
  list: ListPanel,
  form: FormModal,
};
