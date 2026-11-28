<template>
  <div v-if="show && station" class="station-tooltip" :style="tooltipStyle">
    <div class="title">{{ station.name }}</div>
    <div class="source-tag">演示数据 · 非实时设备</div>
    <div class="row">
      <span>站点类型</span>
      <strong>{{ stationTypeText }}</strong>
    </div>
    <div class="row">
      <span>所属流域</span>
      <strong>{{ station.basin }}</strong>
    </div>
    <div class="row">
      <span>参考水质类别</span>
      <strong>{{ station.waterQualityType }}</strong>
    </div>
    <div class="row">
      <span>审核状态</span>
      <strong :class="station.polluted ? 'warning' : 'safe'">
        {{ station.reviewStatus }}
      </strong>
    </div>
    <div class="factor-list">
      <div class="factor-title">示例因子 / 演示阈值</div>
      <div v-for="factor in station.factors" :key="factor.name" class="factor-row">
        <span>{{ factor.name }}</span>
        <strong :class="factor.exceeded ? 'danger' : ''">
          {{ factor.value }} {{ factor.unit }} / {{ factor.limit }}
        </strong>
      </div>
    </div>
  </div>
</template>

<script>
import { STATION_TYPE_META } from "./station-data";

export default {
  name: "StationTooltip",
  props: {
    show: {
      type: Boolean,
      default: false,
    },
    x: {
      type: Number,
      default: 0,
    },
    y: {
      type: Number,
      default: 0,
    },
    station: {
      type: Object,
      default: null,
    },
  },
  computed: {
    tooltipStyle() {
      return {
        left: `${Math.min(this.x, window.innerWidth - 310)}px`,
        top: `${Math.min(this.y, window.innerHeight - 330)}px`,
      };
    },
    stationTypeText() {
      if (!this.station) {
        return "-";
      }
      return STATION_TYPE_META[this.station.type]?.label || "未知";
    },
  },
};
</script>

<style scoped lang="scss">
.station-tooltip {
  position: fixed;
  z-index: 1200;
  width: 290px;
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid rgba(104, 206, 255, 0.7);
  background: rgba(6, 20, 38, 0.94);
  color: #eef8ff;
  pointer-events: none;
  box-shadow: 0 0 14px rgba(47, 161, 255, 0.25);
  backdrop-filter: blur(8px);
}

.title {
  margin-bottom: 6px;
  color: #8bdfff;
  font-size: 14px;
  font-weight: 700;
}

.source-tag {
  display: inline-block;
  margin-bottom: 8px;
  padding: 2px 7px;
  border-radius: 10px;
  background: rgba(246, 212, 75, 0.15);
  color: #f6d44b;
  font-size: 11px;
}

.row,
.factor-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin: 6px 0;
  font-size: 12px;
}

.row > span,
.factor-row > span {
  color: #8da9bd;
}

.factor-list {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid rgba(104, 206, 255, 0.2);
}

.factor-title {
  margin-bottom: 6px;
  color: #8dd9ff;
  font-size: 12px;
}

.factor-row strong {
  font-size: 11px;
  font-weight: 500;
}

.safe {
  color: #69ffb5;
}

.warning {
  color: #ffd166;
}

.danger {
  color: #ff6464;
}
</style>
