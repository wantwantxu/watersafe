<template>
  <AdminFormModal :show="show" :page="page" @close="$emit('close')" />
</template>

<script setup>
import { computed } from "vue";
import AdminFormModal from "../../components/AdminFormModal.vue";
import { moduleConfigs } from "../module-configs";

defineProps({
  show: {
    type: Boolean,
    required: true,
  },
});

defineEmits(["close"]);

const page = computed(() => moduleConfigs["permission-management"]);
</script>
