import ListPanel from "./ListPanel.vue";
import FormModal from "./FormModal.vue";
import { moduleConfigs } from "../module-configs";

export default {
  key: "quality-eval",
  title: moduleConfigs["quality-eval"].title,
  list: ListPanel,
  form: FormModal,
};
