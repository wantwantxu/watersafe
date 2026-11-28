<template>
  <div class="modal-overlay" :class="{ show }" @click.self="$emit('close')">
    <div class="modal-box">
      <header class="modal-header">
        <div class="modal-title">{{ page.modalTitle }}</div>
        <button class="modal-close" @click="$emit('close')"><i class="fa-solid fa-xmark"></i></button>
      </header>

      <div class="modal-body">
        <form class="form-grid" @submit.prevent>
          <div v-for="field in page.formFields" :key="field.label" class="form-group" :class="{ full: field.full }">
            <label class="form-label">
              <span v-if="field.required" class="req">*</span>
              {{ field.label }}
            </label>
            <input
              v-if="field.type === 'text'"
              type="text"
              class="input-text input-full"
              :placeholder="field.placeholder || '请输入'"
            />
            <input v-else-if="field.type === 'date'" type="date" class="input-text input-full" />
            <input v-else-if="field.type === 'datetime'" type="datetime-local" class="input-text input-full" />
            <input v-else-if="field.type === 'month'" type="month" class="input-text input-full" />
            <input v-else-if="field.type === 'year'" type="number" min="2000" max="2100" class="input-text input-full" placeholder="年份" />
            <select v-else-if="field.type === 'select'" class="input-text input-full">
              <option v-for="option in field.options" :key="option">{{ option }}</option>
            </select>
            <textarea
              v-else-if="field.type === 'textarea'"
              class="input-text input-full"
              rows="3"
              :placeholder="field.placeholder || ''"
            ></textarea>
            <div v-else-if="field.type === 'upload'" class="upload-area">
              <i class="fa-solid fa-cloud-arrow-up"></i>
              <div class="title">点击或将文件拖拽到这里上传</div>
              <div class="desc">{{ field.placeholder }}</div>
            </div>
          </div>
        </form>
      </div>

      <footer class="modal-footer">
        <button class="btn" @click="$emit('close')">取消</button>
        <button class="btn btn-outline"><i class="fa-solid fa-floppy-disk"></i> 保存草稿</button>
        <button class="btn btn-primary" @click="$emit('close')"><i class="fa-solid fa-paper-plane"></i> 提交</button>
      </footer>
    </div>
  </div>
</template>

<script setup>
defineProps({
  show: {
    type: Boolean,
    required: true,
  },
  page: {
    type: Object,
    required: true,
  },
});

defineEmits(["close"]);
</script>
