<template>
  <header class="cockpit-header">
    <div class="brand-block">
      <div class="brand-icon"><i class="fa-solid fa-water"></i></div>
      <div>
        <h1>水质自动监测与统计分析系统</h1>
        <p>监测驾驶舱 · 空间态势与业务核查</p>
      </div>
    </div>

    <div class="header-context">
      <span class="context-item"><i class="fa-solid fa-location-dot"></i> 湖北省</span>
      <span class="context-divider latest-divider"></span>
      <span class="context-item latest-context"><i class="fa-regular fa-clock"></i> 最新演示快照</span>
      <span class="context-divider"></span>
      <span class="context-item standard"><span>评价参考</span><strong>GB 3838—2002</strong></span>
    </div>

    <div class="header-actions">
      <span class="demo-badge"><i class="fa-solid fa-flask"></i> 演示数据 · 设备接口未接入</span>
      <button class="back-button" @click="$emit('back')">
        <i class="fa-solid fa-arrow-left"></i> 返回管理
      </button>
    </div>
  </header>
</template>

<script setup>
defineEmits(["back"]);
</script>

<style scoped lang="scss">
.cockpit-header {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 0 22px;
  color: #eaf7ff;
  border-bottom: 1px solid rgba(77, 193, 255, 0.28);
  background:
    linear-gradient(90deg, rgba(2, 25, 50, 0.98), rgba(5, 43, 76, 0.96), rgba(2, 25, 50, 0.98)),
    url("@/assets/images/map/top-bg.png") center / cover no-repeat;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.22);
  z-index: 20;
}

.brand-block,
.header-context,
.header-actions,
.context-item {
  display: flex;
  align-items: center;
}

.brand-block {
  gap: 12px;
  min-width: 330px;
}

.brand-icon {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  color: #65e5ff;
  border: 1px solid rgba(83, 216, 255, 0.5);
  background: rgba(34, 172, 255, 0.14);
  box-shadow: inset 0 0 16px rgba(34, 172, 255, 0.16);
  font-size: 21px;
}

h1 {
  margin: 0;
  font-size: 18px;
  font-weight: 650;
  letter-spacing: 1px;
}

p {
  margin: 4px 0 0;
  color: #7fa8c2;
  font-size: 11px;
  letter-spacing: 1px;
}

.header-context {
  gap: 14px;
  color: #a9c9dc;
  font-size: 12px;
}

.context-item {
  gap: 7px;
  white-space: nowrap;

  i {
    color: #45cfff;
  }
}

.context-divider {
  width: 1px;
  height: 16px;
  background: rgba(122, 190, 225, 0.22);
}

.standard span {
  color: #7897ac;
}

.standard strong {
  color: #d7f4ff;
  font-weight: 500;
}

.header-actions {
  gap: 12px;
}

.demo-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 10px;
  color: #f6d44b;
  border: 1px solid rgba(246, 212, 75, 0.28);
  background: rgba(246, 212, 75, 0.08);
  font-size: 11px;
  white-space: nowrap;
}

.back-button {
  height: 34px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 0 13px;
  color: #d8f2ff;
  border: 1px solid rgba(94, 198, 255, 0.36);
  background: rgba(26, 112, 166, 0.22);
  font-size: 12px;
  cursor: pointer;

  &:hover {
    color: #fff;
    border-color: #45cfff;
    background: rgba(34, 172, 255, 0.25);
  }
}

@media (max-width: 1320px) {
  .brand-block {
    min-width: 280px;
  }

  .header-context .latest-context,
  .header-context .latest-divider {
    display: none;
  }
}

@media (max-width: 1180px) {
  .header-context {
    display: none;
  }
}

@media (max-width: 980px) {
  .cockpit-header {
    height: auto;
    min-height: 68px;
    flex-wrap: wrap;
    padding: 12px 16px;
  }

  .brand-block {
    min-width: 0;
    flex: 1;
  }

  .header-context {
    display: none;
  }
}
</style>
