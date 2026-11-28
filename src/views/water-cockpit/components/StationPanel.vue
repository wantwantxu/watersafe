<template>
  <aside class="station-panel">
    <div class="panel-intro">
      <span class="eyebrow">STATION DIRECTORY</span>
      <div class="station-title-row">
        <h2>监测站点清单</h2>
        <span>{{ filteredStations.length }} / {{ totalCount }}</span>
      </div>
      <p>选择站点可联动地图定位与因子详情</p>
    </div>

    <div class="station-tools">
      <label class="station-search">
        <i class="fa-solid fa-magnifying-glass"></i>
        <input
          :value="query"
          placeholder="搜索站点名称 / 编码 / 流域"
          @input="$emit('update:query', $event.target.value)"
        />
        <button v-if="query" aria-label="清除搜索" @click="$emit('update:query', '')">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </label>
      <div class="status-filters">
        <button
          v-for="option in statusOptions"
          :key="option.value"
          :class="{ active: status === option.value }"
          ::aria-pressed="status === option.value"
          @click="$emit('update:status', option.value)"
        >
          {{ option.label }}
        </button>
      </div>
      <div v-if="selectedFactor || selectedCategory || selectedType" class="active-filters">
        <span v-if="selectedFactor" class="factor-filter">
          <i class="fa-solid fa-flask"></i> {{ selectedFactor }}超限
          <button aria-label="清除因子筛选" @click="$emit('factor-select', '')">×</button>
        </span>
        <span v-if="selectedCategory" class="category-filter">
          <i class="fa-solid fa-chart-pie"></i> {{ selectedCategory }}
          <button aria-label="清除类别筛选" @click="$emit('category-select', '')">×</button>
        </span>
        <span v-if="selectedType" class="type-filter">
          <i class="fa-solid fa-layer-group"></i> {{ typeMeta[selectedType]?.label || selectedType }}
          <button aria-label="清除类型筛选" @click="$emit('type-select', '')">×</button>
        </span>
      </div>
    </div>

    <div class="station-table-wrap">
      <table v-if="filteredStations.length" class="station-table">
        <thead>
          <tr>
            <th>站点</th>
            <th>类型</th>
            <th>参考类别</th>
            <th>审核状态</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="station in pagedStations"
            :key="station.id"
            :class="{ selected: selectedStationId === station.id }"
            tabindex="0"
            @click="$emit('select-station', station.id)"
            @keydown.enter="$emit('select-station', station.id)"
          >
            <td>
              <div class="station-name-cell">
                <span class="station-dot" :style="{ background: typeMeta[station.type]?.color }"></span>
                <div>
                  <strong>{{ station.name }}</strong>
                  <small>{{ station.id }}</small>
                </div>
              </div>
            </td>
            <td>{{ shortType(station.type) }}</td>
            <td>
              <span class="category-tag" :class="{ danger: station.polluted }">
                {{ station.waterQualityType }}
              </span>
            </td>
            <td>
              <span class="review-tag" :class="{ pending: station.reviewStatus === '待复核' }">
                {{ station.reviewStatus }}
              </span>
            </td>
            <td>
              <button
                class="locate-button"
                :aria-label="`定位${station.name}`"
                @click.stop="$emit('select-station', station.id)"
              >
                <i class="fa-solid fa-crosshairs"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="!filteredStations.length" class="empty-state">
        <i class="fa-solid fa-folder-open"></i>
        <strong>没有匹配的站点</strong>
        <span>请调整搜索词或筛选条件</span>
      </div>
    </div>

    <div class="table-pagination">
      <span>每页 {{ pageSize }} 条</span>
      <div>
        <button aria-label="上一页" :disabled="page <= 1" @click="changePage(page - 1)">
          <i class="fa-solid fa-chevron-left"></i>
        </button>
        <span>{{ page }} / {{ pageCount }}</span>
        <button aria-label="下一页" :disabled="page >= pageCount" @click="changePage(page + 1)">
          <i class="fa-solid fa-chevron-right"></i>
        </button>
      </div>
    </div>

    <section class="quality-card">
      <div class="quality-title">
        <i class="fa-solid fa-shield-halved"></i>
        <h3>数据质量闭环</h3>
      </div>
      <div class="quality-grid">
        <div><span>已审核</span><strong>{{ reviewedCount }}</strong></div>
        <div><span>待复核</span><strong class="amber">{{ pendingCount }}</strong></div>
        <div><span>超限站次</span><strong class="danger">{{ exceededCount }}</strong></div>
      </div>
      <p><i class="fa-solid fa-circle-info"></i> 审核仅记录处理结论，不覆盖原始监测值。</p>
    </section>
  </aside>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { STATION_TYPE_META } from "./map/station-data";

const props = defineProps({
  filteredStations: { type: Array, required: true },
  totalCount: { type: Number, required: true },
  pendingCount: { type: Number, required: true },
  reviewedCount: { type: Number, required: true },
  exceededCount: { type: Number, required: true },
  selectedStationId: { type: String, default: "" },
  selectedFactor: { type: String, default: "" },
  selectedCategory: { type: String, default: "" },
  selectedType: { type: String, default: "" },
  query: { type: String, default: "" },
  status: { type: String, default: "all" },
});

defineEmits([
  "update:query",
  "update:status",
  "factor-select",
  "category-select",
  "type-select",
  "select-station",
]);

const statusOptions = [
  { label: "全部", value: "all" },
  { label: "存在超限", value: "exceeded" },
  { label: "待复核", value: "pending" },
  { label: "已审核", value: "reviewed" },
];
const typeMeta = STATION_TYPE_META;
const pageSize = 8;
const page = ref(1);
const pageCount = computed(() => Math.max(1, Math.ceil(props.filteredStations.length / pageSize)));
const pagedStations = computed(() =>
  props.filteredStations.slice((page.value - 1) * pageSize, page.value * pageSize)
);

watch(
  () => props.filteredStations.map((station) => station.id).join(","),
  () => {
    page.value = 1;
  }
);

function changePage(nextPage) {
  page.value = Math.min(Math.max(nextPage, 1), pageCount.value);
}

function shortType(type) {
  return {
    surface: "地表水",
    groundwater: "地下水",
    drinking: "饮用水",
    outfall: "排污口",
  }[type] || type;
}
</script>

<style scoped lang="scss">
.station-panel {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 12px;
  color: #eaf7ff;
  background:
    radial-gradient(circle at 80% 0%, rgba(18, 116, 171, 0.18), transparent 42%),
    linear-gradient(180deg, rgba(3, 24, 46, 0.98), rgba(4, 29, 52, 0.98));
}

.panel-intro {
  flex-shrink: 0;
  padding: 0 3px 10px;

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
}

.station-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;

  > span {
    color: #45cfff;
    font-family: "DS-DIGIT", monospace;
    font-size: 14px;
  }
}

.station-tools {
  flex-shrink: 0;
  padding: 0 1px 8px;
}

.station-search {
  height: 32px;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 0 9px;
  border: 1px solid rgba(79, 183, 232, 0.25);
  background: rgba(2, 18, 36, 0.7);

  > i {
    color: #4fbde7;
    font-size: 11px;
  }

  input {
    min-width: 0;
    flex: 1;
    color: #eaf7ff;
    border: 0;
    outline: 0;
    background: transparent;
    font-size: 10px;

    &::placeholder { color: #5e7f96; }
  }

  button {
    padding: 0;
    color: #7897ac;
    border: 0;
    background: transparent;
    cursor: pointer;
  }
}

.status-filters {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 5px;
  margin-top: 7px;

  button {
    height: 26px;
    color: #7897ac;
    border: 1px solid rgba(79, 183, 232, 0.16);
    background: rgba(8, 39, 66, 0.56);
    font-size: 9px;
    cursor: pointer;

    &.active,
    &:hover {
      color: #65e5ff;
      border-color: rgba(69, 207, 255, 0.48);
      background: rgba(38, 146, 205, 0.16);
    }
  }
}

.active-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 7px;

  > span {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 6px;
    border: 1px solid rgba(69, 207, 255, 0.2);
    background: rgba(69, 207, 255, 0.07);
    font-size: 8px;

    &.factor-filter {
      color: #f6d44b;
      border-color: rgba(246, 212, 75, 0.2);
      background: rgba(246, 212, 75, 0.07);
    }
  }

  button {
    padding: 0 2px;
    color: inherit;
    border: 0;
    background: transparent;
    line-height: 1;
    cursor: pointer;
  }
}

.station-table-wrap {
  min-height: 0;
  flex: 1;
  overflow: hidden;
  border: 1px solid rgba(79, 183, 232, 0.16);
  background: rgba(2, 20, 39, 0.52);
}

.station-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;

  th {
    height: 29px;
    padding: 0 6px;
    color: #7897ac;
    border-bottom: 1px solid rgba(79, 183, 232, 0.18);
    background: #071f38;
    font-size: 8px;
    font-weight: 500;
    text-align: left;
  }

  th:nth-child(1) { width: 41%; }
  th:nth-child(2) { width: 15%; }
  th:nth-child(3) { width: 17%; }
  th:nth-child(4) { width: 19%; }
  th:nth-child(5) { width: 8%; }

  td {
    padding: 6px;
    color: #91b5ca;
    border-bottom: 1px solid rgba(79, 183, 232, 0.09);
    font-size: 8px;
    vertical-align: middle;
  }

  tbody tr {
    cursor: pointer;
    transition: background 0.2s;

    &:hover,
    &.selected {
      background: rgba(38, 146, 205, 0.13);
    }

    &.selected {
      box-shadow: inset 2px 0 #45cfff;
    }

    &:focus-visible {
      outline: 1px solid #45cfff;
      outline-offset: -1px;
    }
  }
}

.station-name-cell {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;

  .station-dot {
    width: 5px;
    height: 5px;
    flex-shrink: 0;
  }

  > div {
    min-width: 0;
  }

  strong,
  small {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    color: #dff6ff;
    font-size: 9px;
    font-weight: 500;
  }

  small {
    margin-top: 2px;
    color: #5e7f96;
    font-size: 7px;
  }
}

.category-tag,
.review-tag {
  display: inline-block;
  padding: 3px 4px;
  white-space: nowrap;
  font-size: 8px;
}

.category-tag {
  color: #65e5ff;
  border: 1px solid rgba(69, 207, 255, 0.2);
  background: rgba(69, 207, 255, 0.08);

  &.danger {
    color: #ff9f88;
    border-color: rgba(255, 100, 100, 0.28);
    background: rgba(255, 100, 100, 0.09);
  }
}

.review-tag {
  color: #62ff9f;
  background: rgba(98, 255, 159, 0.07);

  &.pending {
    color: #f6d44b;
    background: rgba(246, 212, 75, 0.08);
  }
}

.locate-button {
  width: 22px;
  height: 22px;
  display: grid;
  place-items: center;
  padding: 0;
  color: #45cfff;
  border: 1px solid rgba(69, 207, 255, 0.2);
  background: rgba(69, 207, 255, 0.07);
  cursor: pointer;

  &:hover {
    color: #fff;
    background: rgba(69, 207, 255, 0.2);
  }
}

.empty-state {
  height: 100%;
  min-height: 160px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  color: #5e7f96;

  i { font-size: 24px; }
  strong { color: #91b5ca; font-size: 11px; font-weight: 500; }
  span { font-size: 9px; }
}

.table-pagination {
  height: 29px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 3px;
  color: #6f8da2;
  font-size: 8px;

  > div {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  button {
    width: 22px;
    height: 22px;
    display: grid;
    place-items: center;
    padding: 0;
    color: #91b5ca;
    border: 1px solid rgba(79, 183, 232, 0.18);
    background: rgba(8, 39, 66, 0.56);
    cursor: pointer;

    &:disabled {
      opacity: 0.35;
      cursor: default;
    }
  }
}

.quality-card {
  flex-shrink: 0;
  padding: 9px 10px;
  border: 1px solid rgba(79, 183, 232, 0.18);
  background: rgba(5, 31, 56, 0.72);
}

.quality-title {
  display: flex;
  align-items: center;
  gap: 6px;

  i { color: #45cfff; font-size: 11px; }

  h3 {
    margin: 0;
    font-size: 11px;
    font-weight: 600;
  }
}

.quality-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 7px;
  margin-top: 7px;

  > div {
    padding-right: 7px;
    border-right: 1px solid rgba(79, 183, 232, 0.12);

    &:last-child { border-right: 0; }
  }

  span,
  strong {
    display: block;
  }

  span {
    color: #7897ac;
    font-size: 8px;
  }

  strong {
    margin-top: 3px;
    color: #62ff9f;
    font-family: "DS-DIGIT", monospace;
    font-size: 18px;
  }

  .amber { color: #f6d44b; }
  .danger { color: #ff8b8b; }
}

.quality-card p {
  display: flex;
  align-items: center;
  gap: 5px;
  margin: 7px 0 0;
  padding-top: 6px;
  color: #6f8da2;
  border-top: 1px solid rgba(79, 183, 232, 0.12);
  font-size: 8px;
  line-height: 1.4;

  i { color: #45cfff; }
}

@media (max-width: 900px) {
  .station-panel {
    height: auto;
    overflow: visible;
  }

  .station-table-wrap {
    max-height: 420px;
    overflow-y: auto;
  }
}
</style>
