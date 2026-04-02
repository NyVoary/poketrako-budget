import { defineStore } from 'pinia'
import { ref } from 'vue'

export type ModalType = 'expense' | 'income' | 'event' | 'category' | 'fixed-charge' | 'goal' | null

export const useUiStore = defineStore('ui', () => {
  const openModalType = ref<ModalType>(null)
  // Optional: context data passed when opening a modal (e.g. transaction to edit)
  const modalContext = ref<Record<string, unknown> | null>(null)

  function openModal(type: Exclude<ModalType, null>, context?: Record<string, unknown>) {
    modalContext.value = context ?? null
    openModalType.value = type
  }

  function closeModal() {
    openModalType.value = null
    modalContext.value = null
  }

  return { openModalType, modalContext, openModal, closeModal }
})
