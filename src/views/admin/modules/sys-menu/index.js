import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "sys-menu",
  title: moduleConfigs["sys-menu"].title,
  list: ListPanel,
  form: FormModal,
};
