<template>
  <div class="cat-list">
    <div v-if="!items || items.length === 0" class="cat-empty">
      Aucune dépense par catégorie
    </div>
    <div v-for="item in visibleItems" :key="item.category" class="cat-row">
      <div class="cat-info">
        <span class="cat-name">{{ item.category }}</span>
        <span class="cat-amount">{{ formatMoney(item.total) }}</span>
      </div>
      <div class="cat-bar-track">
        <div
          class="cat-bar-fill"
          :style="{ width: `${item.percentage}%` }"
        />
      </div>
      <span class="cat-pct">{{ Math.round(item.percentage) }}%</span>
    </div>
    <button v-if="items && items.length > maxVisible" class="cat-more" @click="showAll = !showAll">
      {{ showAll ? 'Voir moins' : `+${items.length - maxVisible} autres` }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useFormatMoney } from '../../composables/useFormatMoney'

interface CategoryItem {
  category: string
  total: number
  percentage: number
}

const props = withDefaults(defineProps<{
  items: CategoryItem[]
  maxVisible?: number
}>(), { maxVisible: 4 })

const { formatMoney } = useFormatMoney()
const showAll = ref(false)

const visibleItems = computed(() =>
  showAll.value ? props.items : props.items.slice(0, props.maxVisible)
)
</script>

<style scoped>
.cat-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cat-empty {
  font-size: 13px;
  color: var(--pk-muted);
  text-align: center;
  padding: 12px 0;
}

.cat-row {
  display: grid;
  grid-template-columns: 1fr auto;
  grid-template-rows: auto auto;
  gap: 4px 8px;
}

.cat-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  grid-column: 1 / -1;
}

.cat-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--pk-text);
}

.cat-amount {
  font-size: 13px;
  font-weight: 700;
  color: var(--pk-danger);
}

.cat-bar-track {
  height: 6px;
  background: var(--pk-border);
  border-radius: 3px;
  overflow: hidden;
  grid-column: 1;
}

.cat-bar-fill {
  height: 100%;
  background: var(--pk-primary);
  border-radius: 3px;
  transition: width 0.4s ease;
}

.cat-pct {
  font-size: 11px;
  color: var(--pk-muted);
  font-weight: 600;
  grid-column: 2;
  align-self: center;
}

.cat-more {
  background: none;
  border: none;
  color: var(--pk-primary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  padding: 4px 0;
  text-align: left;
}
</style>
