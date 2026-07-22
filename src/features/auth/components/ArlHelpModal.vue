<script setup lang="ts">
import { useI18n } from 'vue-i18n';

defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits(['close']);
const { t } = useI18n();

const steps = [
  {
    number: 1,
    titleKey: 'auth.modal.step1_title',
    descKey: 'auth.modal.step1_desc',
  },
  {
    number: 2,
    titleKey: 'auth.modal.step2_title',
    descKey: 'auth.modal.step2_desc',
  },
  {
    number: 3,
    titleKey: 'auth.modal.step3_title',
    descKey: 'auth.modal.step3_desc',
  },
  {
    number: 4,
    titleKey: 'auth.modal.step4_title',
    descKey: 'auth.modal.step4_desc',
  },
  {
    number: 5,
    titleKey: 'auth.modal.step5_title',
    descKey: 'auth.modal.step5_desc',
  },
];
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0 scale-95"
    enter-to-class="opacity-100 scale-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100 scale-100"
    leave-to-class="opacity-0 scale-95"
  >
    <div v-if="isOpen" class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md" @click.self="emit('close')">
      <div class="bg-surface w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-white/10 flex flex-col max-h-[85vh]">
        <!-- Header -->
        <div class="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-white/5">
          <div class="flex items-center gap-3">
            <div class="p-2 bg-primary/10 rounded-xl text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 16v-4"/>
                <path d="M12 8h.01"/>
              </svg>
            </div>
            <div>
              <h2 class="text-lg font-bold text-white leading-tight">
                {{ t('auth.modal.title') }}
              </h2>
              <p class="text-xs text-textGray mt-0.5">
                {{ t('auth.modal.subtitle') }}
              </p>
            </div>
          </div>
          <button @click="emit('close')" class="p-2 hover:bg-white/10 text-textGray hover:text-white rounded-full transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>

        <!-- Content -->
        <div class="flex-1 overflow-y-auto p-6 space-y-4">
          <!-- Steps List -->
          <div class="space-y-3">
            <div 
              v-for="step in steps" 
              :key="step.number" 
              class="flex items-start gap-4 p-3.5 rounded-xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition-colors"
            >
              <div class="w-7 h-7 rounded-full bg-primary/20 text-primary border border-primary/30 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                {{ step.number }}
              </div>
              <div class="space-y-1 flex-1">
                <h3 class="text-sm font-semibold text-white">
                  {{ t(step.titleKey) }}
                </h3>
                <p class="text-xs text-textGray leading-relaxed">
                  {{ t(step.descKey) }}
                </p>
              </div>
            </div>
          </div>

          <!-- Note / Warning Card -->
          <div class="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-amber-400 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
              <line x1="12" y1="9" x2="12" y2="13"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <div class="space-y-1">
              <h4 class="text-xs font-bold text-amber-400 uppercase tracking-wider">
                {{ t('auth.modal.note_title') }}
              </h4>
              <p class="text-xs text-amber-200/80 leading-relaxed">
                {{ t('auth.modal.note_desc') }}
              </p>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="px-6 py-4 bg-white/5 border-t border-white/5 flex justify-end">
          <button 
            @click="emit('close')"
            class="px-6 py-2 bg-primary text-black font-bold text-sm rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 active:scale-[0.98]"
          >
            {{ t('auth.modal.close') }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}
</style>
