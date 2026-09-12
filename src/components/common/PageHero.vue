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
  justify-content: center;
  padding: 40px 0 32px;
  min-height: 200px;
}
.compact .hero-inner {
  padding: 28px 0 20px;
  min-height: 160px;
}
.copy {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 760px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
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
  line-height: 1.7;
}
.search-wrap {
  margin-top: 22px;
  width: 100%;
  display: flex;
  justify-content: center;
}
.extra {
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}
.illustration {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 200px;
  display: flex;
  justify-content: flex-end;
  pointer-events: none;
  opacity: 0.95;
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
