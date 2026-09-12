<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    compact?: boolean
  }>(),
  {
    subtitle: '',
    compact: false,
  },
)
</script>

<template>
  <section class="page-hero" :class="{ compact }">
    <div class="page-wrap hero-inner">
      <div class="copy">
        <h1>{{ title }}</h1>
        <p v-if="subtitle" class="sub">{{ subtitle }}</p>
        <div v-if="$slots.search" class="search-wrap">
          <slot name="search" />
        </div>
        <div v-if="$slots.extra" class="extra">
          <slot name="extra" />
        </div>
      </div>
      <div v-if="$slots.illustration" class="illustration" aria-hidden="true">
        <slot name="illustration" />
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.page-hero {
  background: linear-gradient(180deg, #eaf5ff 0%, #f5f8fc 100%);
  overflow: hidden;
}
.hero-inner {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  padding: 36px 0 28px;
  min-height: 180px;
}
.compact .hero-inner {
  padding: 28px 0 20px;
  min-height: 150px;
}
.copy {
  flex: 1;
  min-width: 0;
  z-index: 1;
}
h1 {
  margin: 0;
  font-size: 36px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.25;
}
.sub {
  margin: 10px 0 0;
  font-size: 15px;
  color: #64748b;
  max-width: 560px;
}
.search-wrap {
  margin-top: 22px;
}
.extra {
  margin-top: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.illustration {
  width: 220px;
  flex-shrink: 0;
  display: flex;
  justify-content: flex-end;
}
@media (max-width: 1000px) {
  .illustration {
    display: none;
  }
  h1 {
    font-size: 30px;
  }
}
</style>
