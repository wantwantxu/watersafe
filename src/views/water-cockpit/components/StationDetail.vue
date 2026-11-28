<template>
  <section v-if="station" class="station-detail" aria-label="站点详情">
    <div class="detail-header">
      <div>
        <span class="detail-eyebrow">STATION DETAIL</span>
        <h2>{{ station.name }}</h2>
        <p>{{ station.id }} · {{ typeLabel }}</p>
      </div>
      <button aria-label="关闭站点详情" @click="$emit('close')"><i class="fa-solid fa-xmark"></i></button>
    </div>

    <div class="detail-badges">
      <span class="demo-badge"><i class="fa-solid fa-flask"></i> 演示数据 · 非实时设备</span>
      <span class="review-badge" :class="{ pending: station.reviewStatus === '待复核' }">
        {{ station.reviewStatus }}
      </span>
    </div>

    <div class="station-meta">
      <div><span>所属流域</span><strong>{{ station.basin }}</strong></div>
      <div><span>参考水质类别</span><strong :class="{ danger: station.polluted }">{{ station.waterQualityType }}</strong></div>
      <div><span>超限因子</span><strong :class="{ danger: station.polluted }">{{ exceededFactors.length }} 项</strong></div>
    </div>

    <div class="detail-section-title">
      <h3><i class="fa-solid fa-flask-vial"></i> 示例因子 / 演示阈值</h3>
      <span>原始值保持不变</span>
    </div>
    <div class="factor-table">
      <div class="factor-table-head">
        <span>因子</span><span>测定值</span><span>参考限值</span><span>状态</span>
      </div>
      <div v-for="factor in station.factors" :key="factor.name" class="factor-table-row">
        <span>{{ factor.name }}</span>
        <strong>{{ factor.value }}<small>{{ factor.unit }}</small></strong>
        <span>{{ factor.limit }}<small>{{ factor.unit }}</small></span>
        <span class="factor-state" :class="{ exceeded: factor.exceeded }">
          {{ factor.exceeded ? "超限" : "未超限" }}
        </span>
      </div>
    </div>
    <p class="detail-integrity"><i class="fa-solid fa-shield-halved"></i> 自动识别仅作为核查线索，需经人工审核确认。</p>

    <div v-if="station.demoReview" class="review-record">
      <div class="review-record-title"><i class="fa-solid fa-circle-check"></i><strong>演示审核记录</strong></div>
      <p>审核人：{{ station.demoReview.reviewer }}</p>
      <p>审核时间：{{ station.demoReview.reviewedAt }}</p>
      <p>审核意见：{{ station.demoReview.opinion }}</p>
    </div>

    <form v-else-if="station.reviewStatus === '待复核'" class="review-form" @submit.prevent="submitReview">
      <label for="review-opinion"><span class="required">*</span> 审核意见</label>
      <textarea
        id="review-opinion"
        v-model="opinion"
        rows="3"
        placeholder="请填写核查结论，至少 4 个字符"
      ></textarea>
      <div class="review-form-footer">
        <span>演示操作仅在当前页面生效</span>
        <button type="submit" :disabled="!canSubmit">
          <i class="fa-solid fa-check"></i> 提交演示审核
        </button>
      </div>
    </form>

    <div v-else class="review-record reviewed">
      <i class="fa-solid fa-circle-check"></i>
      <span>该演示站点已完成审核</span>
    </div>
  </section>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { STATION_TYPE_META } from "./map/station-data";

const props = defineProps({
  station: { type: Object, default: null },
});

const emit = defineEmits(["close", "review"]);

const opinion = ref("");
const exceededFactors = computed(() =>
  props.station?.factors.filter((factor) => factor.exceeded) || []
);
const typeLabel = computed(() =>
  props.station ? STATION_TYPE_META[props.station.type]?.label || "未知类型" : ""
);
const canSubmit = computed(() => opinion.value.trim().length >= 4);

watch(
  () => props.station?.id,
  () => {
    opinion.value = "";
  }
);

function submitReview() {
  if (!props.station || !canSubmit.value) return;
  emit("review", {
    id: props.station.id,
    opinion: opinion.value.trim(),
  });
}
</script>

<style scoped lang="scss">
.station-detail {
  position: absolute;
  top: 66px;
  right: 16px;
  z-index: 10;
  width: 338px;
  max-height: calc(100% - 112px);
  overflow-y: auto;
  padding: 16px;
  color: #eaf7ff;
  border: 1px solid rgba(88, 193, 245, 0.38);
  border-top: 2px solid #45cfff;
  background: rgba(4, 25, 47, 0.97);
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.42);
  backdrop-filter: blur(12px);
  scrollbar-width: thin;
  scrollbar-color: rgba(69, 207, 255, 0.3) transparent;
}

.detail-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;

  .detail-eyebrow {
    color: #3fbbf0;
    font-size: 8px;
    letter-spacing: 2px;
  }

  h2 {
    margin: 5px 0;
    font-size: 16px;
    font-weight: 600;
  }

  p {
    margin: 0;
    color: #7897ac;
    font-size: 10px;
  }

  button {
    width: 26px;
    height: 26px;
    display: grid;
    place-items: center;
    padding: 0;
    color: #7897ac;
    border: 1px solid rgba(88, 193, 245, 0.18);
    background: transparent;
    cursor: pointer;

    &:hover { color: #fff; border-color: #45cfff; }
  }
}

.detail-badges {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 13px 0;

  .demo-badge,
  .review-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 7px;
    font-size: 9px;
  }

  .demo-badge {
    color: #f6d44b;
    border: 1px solid rgba(246, 212, 75, 0.2);
    background: rgba(246, 212, 75, 0.07);
  }

  .review-badge {
    color: #62ff9f;
    background: rgba(98, 255, 159, 0.08);

    &.pending {
      color: #f6d44b;
      background: rgba(246, 212, 75, 0.08);
    }
  }
}

.station-meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;

  > div {
    padding: 9px;
    border: 1px solid rgba(88, 193, 245, 0.14);
    background: rgba(8, 39, 66, 0.5);

    &:first-child {
      grid-column: span 2;
    }
  }

  span,
  strong {
    display: block;
  }

  span {
    color: #6f8da2;
    font-size: 9px;
  }

  strong {
    margin-top: 4px;
    color: #dff6ff;
    font-size: 11px;
    font-weight: 500;
  }

  .danger { color: #ff9f88; }
}

.detail-section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 15px 0 8px;

  h3 {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    font-size: 11px;
    font-weight: 600;

    i { color: #45cfff; }
  }

  > span {
    color: #62ff9f;
    font-size: 8px;
  }
}

.factor-table {
  border: 1px solid rgba(88, 193, 245, 0.16);

  .factor-table-head,
  .factor-table-row {
    display: grid;
    grid-template-columns: 1.15fr 0.9fr 0.9fr 0.6fr;
    align-items: center;
    gap: 5px;
    padding: 8px;
  }

  .factor-table-head {
    color: #7897ac;
    background: rgba(69, 207, 255, 0.07);
    font-size: 8px;
  }

  .factor-table-row {
    color: #91b5ca;
    border-top: 1px solid rgba(88, 193, 245, 0.1);
    font-size: 9px;

    strong {
      color: #dff6ff;
      font-weight: 500;
    }

    small {
      margin-left: 3px;
      color: #5e7f96;
      font-size: 7px;
    }
  }

  .factor-state {
    color: #62ff9f;
    font-size: 8px;

    &.exceeded { color: #ff8b8b; }
  }
}

.detail-integrity {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin: 9px 0 0;
  color: #6f8da2;
  font-size: 8px;
  line-height: 1.6;

  i { margin-top: 2px; color: #45cfff; }
}

.review-form {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(88, 193, 245, 0.16);

  label {
    display: block;
    margin-bottom: 7px;
    color: #b9d6e8;
    font-size: 10px;

    .required { color: #ff8b8b; }
  }

  textarea {
    width: 100%;
    padding: 9px;
    resize: vertical;
    color: #eaf7ff;
    border: 1px solid rgba(88, 193, 245, 0.24);
    outline: 0;
    background: rgba(2, 18, 36, 0.72);
    font-size: 10px;
    line-height: 1.6;

    &::placeholder { color: #5e7f96; }
    &:focus { border-color: #45cfff; }
  }
}

.review-form-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 9px;

  > span {
    color: #6f8da2;
    font-size: 8px;
  }

  button {
    height: 30px;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 0 10px;
    color: #031a2e;
    border: 1px solid #45cfff;
    background: #45cfff;
    font-size: 9px;
    font-weight: 600;
    cursor: pointer;

    &:disabled {
      color: #7897ac;
      border-color: rgba(88, 193, 245, 0.18);
      background: rgba(88, 193, 245, 0.08);
      cursor: not-allowed;
    }
  }
}

.review-record {
  margin-top: 14px;
  padding: 11px;
  color: #91b5ca;
  border: 1px solid rgba(98, 255, 159, 0.18);
  background: rgba(98, 255, 159, 0.05);
  font-size: 9px;
  line-height: 1.7;

  .review-record-title {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 5px;
    color: #62ff9f;
  }

  p { margin: 3px 0; }

  &.reviewed {
    display: flex;
    align-items: center;
    gap: 7px;
    color: #62ff9f;
  }
}

@media (max-width: 620px) {
  .station-detail {
    top: 58px;
    right: 8px;
    width: calc(100% - 16px);
    max-height: calc(100% - 96px);
  }
}
</style>
