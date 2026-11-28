<template>
  <section class="search-panel">
    <div v-for="field in page.searchFields" :key="field.label" class="search-item">
      <label>{{ field.label }}</label>

      <input
        v-if="field.type === 'text'"
        type="text"
        class="input-text"
        :style="{ width: field.width || '200px' }"
        :placeholder="field.placeholder || '请输入'"
      />

      <select v-else-if="field.type === 'select'" class="input-text" :style="{ width: field.width || '200px' }">
        <option v-for="option in field.options" :key="option">{{ option }}</option>
      </select>

      <template v-else-if="field.type === 'dateRange'">
        <input type="date" class="input-text" style="width: 156px" />
        <input type="date" class="input-text" style="width: 156px" />
      </template>

      <input v-else-if="field.type === 'date'" type="date" class="input-text" :style="{ width: field.width || '200px' }" />
      <input v-else-if="field.type === 'month'" type="month" class="input-text" :style="{ width: field.width || '200px' }" />
      <input
        v-else-if="field.type === 'year'"
        type="number"
        min="2000"
        max="2100"
        class="input-text"
        :style="{ width: field.width || '200px' }"
        placeholder="年份"
      />
    </div>

    <div style="display: flex; gap: 12px; margin-left: auto">
      <button class="btn btn-primary"><i class="fa-solid fa-magnifying-glass"></i> 查询</button>
      <button class="btn"><i class="fa-solid fa-rotate-left"></i> 重置</button>
    </div>
  </section>

  <div class="data-card">
    <div class="toolbar">
      <button
        v-for="(action, index) in page.actions"
        :key="action"
        class="btn"
        :class="{ 'btn-primary': index === 0, 'btn-outline': index === 1 }"
        @click="$emit('action-click', action)"
      >
        <i class="fa-solid" :class="actionIcon(action)"></i> {{ action }}
      </button>
    </div>

    <div v-if="page.summary.length" class="summary-strip">
      <div v-for="item in page.summary" :key="item.label" class="summary-card">
        <div class="summary-value">{{ item.value }}</div>
        <div class="summary-label">{{ item.label }}</div>
      </div>
    </div>

    <div v-if="page.charts && page.charts.length" class="chart-strip">
      <div v-for="(chart, index) in page.charts" :key="chart.title || index" class="chart-card">
        <div class="chart-title">{{ chart.title || `图表 ${index + 1}` }}</div>
        <div class="chart-canvas" :style="{ height: chart.height || '260px' }" :ref="(el) => setChartRef(el, index)"></div>
      </div>
    </div>

    <div class="table-box">
      <div class="table-thead">
        <table>
          <thead>
            <tr>
              <th v-for="column in page.columns" :key="column.key" :width="column.width">{{ column.label }}</th>
            </tr>
          </thead>
        </table>
      </div>
      <div class="table-tbody">
        <table>
          <tbody>
            <tr v-for="(row, index) in page.rows" :key="index">
              <td v-for="column in page.columns" :key="column.key" :width="column.width">
                <span v-if="column.tagKey" class="status-tag" :class="tagClass(row[column.tagKey])">{{ row[column.key] }}</span>
                <span v-else>{{ row[column.key] }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <footer class="pagination">
      <span style="margin-right: auto; font-size: 13px; color: var(--text-secondary)">共 {{ page.total }} 条数据</span>
      <button class="btn">上一页</button>
      <button class="btn btn-primary">1</button>
      <button class="btn">2</button>
      <button class="btn">3</button>
      <span style="color: var(--text-placeholder); padding: 0 4px">...</span>
      <button class="btn">26</button>
      <button class="btn">下一页</button>
    </footer>
  </div>
</template>

<script setup>
import * as echarts from "echarts";
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = defineProps({
  page: {
    type: Object,
    required: true,
  },
  actionIcon: {
    type: Function,
    required: true,
  },
  tagClass: {
    type: Function,
    required: true,
  },
});

defineEmits(["action-click"]);

const chartRefs = ref([]);
const chartInstances = ref([]);

const setChartRef = (el, index) => {
  if (el) {
    chartRefs.value[index] = el;
  }
};

const destroyCharts = () => {
  chartInstances.value.forEach((instance) => instance && instance.dispose());
  chartInstances.value = [];
};

const renderCharts = async () => {
  destroyCharts();
  const charts = props.page?.charts || [];
  if (!charts.length) {
    return;
  }

  await nextTick();
  charts.forEach((chart, index) => {
    const container = chartRefs.value[index];
    if (!container) {
      return;
    }
    const instance = echarts.init(container);
    instance.setOption(chart.option || {});
    chartInstances.value.push(instance);
  });
};

const resizeCharts = () => {
  chartInstances.value.forEach((instance) => instance && instance.resize());
};

watch(
  () => props.page,
  () => {
    chartRefs.value = [];
    renderCharts();
  },
  { immediate: true }
);

onMounted(() => {
  window.addEventListener("resize", resizeCharts);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", resizeCharts);
  destroyCharts();
});
</script>

<style scoped>
.chart-strip {
  padding: 12px 24px;
  border-bottom: 1px solid var(--border);
  display: grid;
  grid-template-columns: repeat(2, minmax(280px, 1fr));
  gap: 12px;
  background: #fff;
}

.chart-card {
  border: 1px solid var(--border);
  background: #fff;
  padding: 10px;
}

.chart-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-main);
  margin-bottom: 8px;
}

.chart-canvas {
  width: 100%;
}

@media (max-width: 1200px) {
  .chart-strip {
    grid-template-columns: 1fr;
  }
}
</style>
