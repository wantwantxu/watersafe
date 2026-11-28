<template>
  <aside class="analytics-panel">
    <div class="panel-intro">
      <div class="intro-title-row">
        <div>
          <span class="eyebrow">MONITORING ANALYTICS</span>
          <h2>监测统计分析</h2>
        </div>
        <button v-if="hasActiveFilters" class="reset-filters" @click="$emit('reset-filters')">
          <i class="fa-solid fa-rotate-left"></i> 重置
        </button>
      </div>
      <p>点击指标或分类，联动右侧清单与地图</p>
    </div>

    <div class="kpi-grid" aria-label="监测指标筛选">
      <button
        class="kpi-card"
        :class="{ active: activeStatus === 'all' }"
        :aria-pressed="activeStatus === 'all'"
        @click="$emit('status-select', 'all')"
      >
        <i class="fa-solid fa-location-crosshairs"></i>
        <strong>{{ totalCount }}</strong>
        <span>监测站点</span>
      </button>
      <button
        class="kpi-card warning"
        :class="{ active: activeStatus === 'exceeded' }"
        :aria-pressed="activeStatus === 'exceeded'"
        @click="$emit('status-select', 'exceeded')"
      >
        <i class="fa-solid fa-triangle-exclamation"></i>
        <strong>{{ exceededStations.length }}</strong>
        <span>存在超限</span>
      </button>
      <button
        class="kpi-card amber"
        :class="{ active: activeStatus === 'pending' }"
        :aria-pressed="activeStatus === 'pending'"
        @click="$emit('status-select', 'pending')"
      >
        <i class="fa-solid fa-clipboard-check"></i>
        <strong>{{ pendingStations.length }}</strong>
        <span>待人工复核</span>
      </button>
      <button
        class="kpi-card success"
        :class="{ active: activeStatus === 'reviewed' }"
        :aria-pressed="activeStatus === 'reviewed'"
        @click="$emit('status-select', 'reviewed')"
      >
        <i class="fa-solid fa-circle-check"></i>
        <strong>{{ reviewedCount }}</strong>
        <span>已审核</span>
      </button>
    </div>

    <section class="panel-card category-card">
      <div class="panel-card-title">
        <div><i class="fa-solid fa-chart-pie"></i><h3>参考水质类别分布</h3></div>
        <span>{{ totalCount }} 个站点</span>
      </div>
      <div class="category-content">
        <V3Echarts
          container="cockpit-category-chart"
          :options="categoryOptions"
          height="126px"
          @chart-click="handleCategoryClick"
        />
        <div class="category-legend">
          <button
            v-for="item in categoryStats"
            :key="item.label"
            :class="{ selected: selectedCategory === item.label, empty: item.value === 0 }"
            :disabled="item.value === 0"
            ::aria-pressed="selectedCategory === item.label"
            @click="$emit('category-select', item.label)"
          >
            <span class="legend-dot" :style="{ background: item.color }"></span>
            <span>{{ item.label }}</span>
            <strong>{{ item.value }}</strong>
          </button>
        </div>
      </div>
      <p class="integrity-note">点击类别筛选站点；参考类别不替代正式水质评价结论。</p>
    </section>

    <section class="panel-card factor-card">
      <div class="panel-card-title">
        <div><i class="fa-solid fa-flask-vial"></i><h3>因子超限分析</h3></div>
        <span>共 {{ exceededFactorCount }} 项次</span>
      </div>
      <div class="factor-head">
        <span>点击因子筛选超限站点</span>
        <button v-if="selectedFactor" @click="$emit('factor-select', '')">清除筛选</button>
      </div>
      <button
        v-for="factor in factorStats"
        :key="factor.name"
        class="factor-row"
        :class="{ selected: selectedFactor === factor.name }"
        @click="$emit('factor-select', selectedFactor === factor.name ? '' : factor.name)"
      >
        <span class="factor-name">{{ factor.name }}</span>
        <span class="factor-progress">
          <span :style="{ width: `${factor.rate}%` }"></span>
        </span>
        <span class="factor-count"><strong>{{ factor.exceeded }}</strong> / {{ factor.total }}</span>
      </button>
    </section>

    <section class="panel-card type-card">
      <div class="panel-card-title">
        <div><i class="fa-solid fa-layer-group"></i><h3>站点类型筛选</h3></div>
        <span>点击联动</span>
      </div>
      <div class="type-list">
        <button
          v-for="item in typeStats"
          :key="item.key"
          :class="{ selected: selectedType === item.key }"
          ::aria-pressed="selectedType === item.key"
          @click="$emit('type-select', item.key)"
        >
          <span class="type-color" :style="{ background: item.color }"></span>
          <span>{{ item.label }}</span>
          <strong>{{ item.value }}</strong>
        </button>
      </div>
    </section>
  </aside>
</template>

<script setup>
import { computed } from "vue";
import V3Echarts from "@/components/V3Echarts.vue";

const props = defineProps({
  totalCount: { type: Number, required: true },
  exceededStations: { type: Array, required: true },
  pendingStations: { type: Array, required: true },
  reviewedCount: { type: Number, required: true },
  exceededFactorCount: { type: Number, required: true },
  categoryStats: { type: Array, required: true },
  factorStats: { type: Array, required: true },
  typeStats: { type: Array, required: true },
  activeStatus: { type: String, default: "all" },
  selectedCategory: { type: String, default: "" },
  selectedType: { type: String, default: "" },
  selectedFactor: { type: String, default: "" },
  hasActiveFilters: { type: Boolean, default: false },
});

const emit = defineEmits(["status-select", "category-select", "type-select", "factor-select", "reset-filters"]);

function handleCategoryClick(params) {
  if (params?.name) emitCategory(params.name);
}

function emitCategory(label) {
  if (props.selectedCategory === label) {
    emit("category-select", "");
    return;
  }
  emit("category-select", label);
}

const categoryOptions = computed(() => ({
  tooltip: {
    trigger: "item",
    backgroundColor: "rgba(6, 24, 44, 0.96)",
    borderColor: "rgba(69, 207, 255, 0.5)",
    textStyle: { color: "#eaf7ff" },
    formatter: "{b}: {c} 个 ({d}%)",
  },
  series: [
    {
      type: "pie",
      radius: ["50%", "74%"],
      center: ["50%", "48%"],
      avoidLabelOverlap: true,
      label: { show: false },
      labelLine: { show: false },
      itemStyle: { borderColor: "#071c33", borderWidth: 2 },
      emphasis: { scaleSize: 4 },
      data: props.categoryStats.map((item) => ({
        name: item.label,
        value: item.value,
        itemStyle: {
          color: item.color,
          opacity: props.selectedCategory && props.selectedCategory !== item.label ? 0.28 : 1,
        },
      })),
    },
  ],
  graphic: [
    {
      type: "text",
      left: "center",
      top: "39%",
      style: {
        text: String(props.totalCount),
        fill: "#eaf7ff",
        fontSize: 23,
        fontFamily: "DS-DIGIT, monospace",
        fontWeight: 700,
      },
    },
    {
      type: "text",
      left: "center",
      top: "57%",
      style: { text: "演示站点", fill: "#7897ac", fontSize: 10 },
    },
  ],
}));
</script>

<style scoped lang="scss">
.analytics-panel {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 12px;
  color: #eaf7ff;
  background:
    radial-gradient(circle at 20% 0%, rgba(18, 116, 171, 0.2), transparent 42%),
    linear-gradient(180deg, rgba(3, 24, 46, 0.98), rgba(4, 29, 52, 0.98));
}

.panel-intro {
  flex-shrink: 0;
  padding: 0 3px 10px;

  .intro-title-row {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 8px;
  }

  .eyebrow {
    color: #3fbbf0;
    font-size: 8px;
    letter-spacing: 2px;
  }

  h2 {
    margin: 4px 0 3px;
    font-size: 16px;
    font-weight: 650;
  }

  p {
    margin: 0;
    color: #7897ac;
    font-size: 9px;
  }

  .reset-filters {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 5px;
    color: #65e5ff;
    border: 1px solid rgba(69, 207, 255, 0.2);
    background: rgba(69, 207, 255, 0.06);
    font-size: 8px;
    cursor: pointer;
  }
}

.kpi-grid {
  flex-shrink: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  margin-bottom: 8px;
}

.kpi-card {
  position: relative;
  min-width: 0;
  min-height: 68px;
  padding: 10px 6px 8px;
  color: #eaf7ff;
  border: 1px solid rgba(79, 183, 232, 0.18);
  border-top: 2px solid #34dcff;
  background: linear-gradient(135deg, rgba(17, 76, 117, 0.32), rgba(7, 35, 61, 0.42));
  text-align: left;
  cursor: pointer;

  i {
    position: absolute;
    top: 7px;
    right: 6px;
    color: rgba(69, 207, 255, 0.36);
    font-size: 10px;
  }

  strong {
    display: block;
    color: #5ee7ff;
    font-family: "DS-DIGIT", monospace;
    font-size: 24px;
    line-height: 1;
    text-shadow: 0 0 12px rgba(52, 220, 255, 0.28);
  }

  span {
    display: block;
    margin-top: 9px;
    overflow: hidden;
    color: #91b5ca;
    font-size: 8px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:hover,
  &.active {
    border-color: rgba(69, 207, 255, 0.55);
    background: rgba(38, 146, 205, 0.18);
    box-shadow: inset 0 -2px #45cfff;
  }

  &.warning {
    border-top-color: #ff6464;

    strong,
    i { color: #ff8b8b; }
  }

  &.amber {
    border-top-color: #f6d44b;

    strong,
    i { color: #f6d44b; }
  }

  &.success {
    border-top-color: #62ff9f;

    strong,
    i { color: #62ff9f; }
  }
}

.panel-card {
  flex-shrink: 0;
  margin-bottom: 8px;
  padding: 10px;
  border: 1px solid rgba(79, 183, 232, 0.18);
  background: rgba(5, 31, 56, 0.72);
  box-shadow: inset 0 0 24px rgba(14, 105, 158, 0.06);
}

.panel-card-title,
.panel-card-title > div {
  display: flex;
  align-items: center;
}

.panel-card-title {
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 7px;

  > div {
    gap: 6px;
    min-width: 0;
  }

  i {
    color: #45cfff;
    font-size: 11px;
  }

  h3 {
    margin: 0;
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
  }

  > span {
    color: #7897ac;
    font-size: 8px;
    white-space: nowrap;
  }
}

.category-content {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(78px, 0.95fr);
  align-items: center;
  gap: 2px;
}

.category-legend {
  display: flex;
  flex-direction: column;
  gap: 4px;

  button {
    display: grid;
    grid-template-columns: 7px 1fr auto;
    align-items: center;
    gap: 5px;
    min-height: 20px;
    padding: 1px 3px;
    color: #91b5ca;
    border: 1px solid transparent;
    background: transparent;
    font-size: 9px;
    text-align: left;
    cursor: pointer;

    &:hover,
    &.selected {
      color: #dff6ff;
      border-color: rgba(69, 207, 255, 0.24);
      background: rgba(38, 146, 205, 0.12);
    }

    &.empty {
      opacity: 0.42;
      cursor: default;
    }
  }

  strong {
    color: #dff6ff;
    font-family: "DS-DIGIT", monospace;
    font-size: 12px;
  }
}

.legend-dot,
.type-color {
  width: 7px;
  height: 7px;
  display: inline-block;
}

.integrity-note {
  margin: 3px 0 0;
  padding-top: 6px;
  color: #6f8da2;
  border-top: 1px solid rgba(79, 183, 232, 0.12);
  font-size: 8px;
  line-height: 1.5;
}

.factor-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 3px;
  color: #6f8da2;
  font-size: 8px;

  button {
    padding: 0;
    color: #45cfff;
    border: 0;
    background: transparent;
    font-size: 8px;
    cursor: pointer;
  }
}

.factor-row {
  width: 100%;
  display: grid;
  grid-template-columns: 80px 1fr 38px;
  align-items: center;
  gap: 6px;
  padding: 7px 5px;
  color: #b9d6e8;
  border: 1px solid transparent;
  border-bottom-color: rgba(79, 183, 232, 0.1);
  background: transparent;
  text-align: left;
  cursor: pointer;

  &:hover,
  &.selected {
    border-color: rgba(69, 207, 255, 0.32);
    background: rgba(38, 146, 205, 0.12);
  }

  &.selected .factor-name {
    color: #65e5ff;
  }
}

.factor-name {
  overflow: hidden;
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.factor-progress {
  height: 4px;
  overflow: hidden;
  background: rgba(117, 161, 188, 0.16);

  > span {
    height: 100%;
    display: block;
    background: linear-gradient(90deg, #f6d44b, #ff6464);
  }
}

.factor-count {
  color: #6f8da2;
  font-size: 8px;
  text-align: right;

  strong {
    color: #ffb0a3;
    font-size: 12px;
  }
}

.type-card {
  margin-top: auto;
  margin-bottom: 0;
}

.type-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;

  button {
    display: grid;
    grid-template-columns: 7px 1fr auto;
    align-items: center;
    gap: 5px;
    min-width: 0;
    min-height: 30px;
    padding: 5px 6px;
    color: #91b5ca;
    border: 1px solid rgba(79, 183, 232, 0.12);
    background: rgba(2, 20, 39, 0.34);
    font-size: 8px;
    text-align: left;
    cursor: pointer;

    > span:nth-child(2) {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    strong {
      color: #dff6ff;
      font-family: "DS-DIGIT", monospace;
      font-size: 12px;
    }

    &:hover,
    &.selected {
      color: #dff6ff;
      border-color: rgba(69, 207, 255, 0.4);
      background: rgba(38, 146, 205, 0.14);
    }
  }
}

@media (max-height: 740px) and (min-width: 901px) {
  .analytics-panel {
    padding: 10px;
  }

  .panel-intro {
    padding-bottom: 8px;
  }

  .kpi-card {
    min-height: 62px;
    padding-top: 9px;

    strong {
      font-size: 22px;
    }
  }

  .panel-card {
    margin-bottom: 7px;
    padding: 9px;
  }

  .factor-row {
    padding-top: 6px;
    padding-bottom: 6px;
  }
}

@media (max-width: 900px) {
  .analytics-panel {
    height: auto;
    overflow: visible;
  }

  .type-card {
    margin-top: 0;
  }
}
</style>
