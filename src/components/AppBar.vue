<script setup lang="ts">
import { getCurrentWindow } from '@tauri-apps/api/window';
import { useAuthStore } from '../features/auth/stores/useAuthStore';
import { useRouter, useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { ref, onMounted, onUnmounted } from 'vue';
import SettingsModal from '../features/dashboard/components/SettingsModal.vue';

const { t } = useI18n();
const appWindow = getCurrentWindow();
const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();
const isSettingsOpen = ref(false);
const isFullscreen = ref(false);

const checkFullscreenState = async () => {
  try {
    const tauriFs = await appWindow.isFullscreen();
    isFullscreen.value = tauriFs || Boolean(document.fullscreenElement);
  } catch (e) {
    isFullscreen.value = Boolean(document.fullscreenElement);
  }
};

const toggleFullscreen = async () => {
  try {
    const currentState = await appWindow.isFullscreen() || Boolean(document.fullscreenElement);
    const newState = !currentState;

    if (newState) {
      // Temporarily enable window decorations to fix Windows DWM taskbar inset bug on frameless windows
      await appWindow.setDecorations(true).catch(() => {});
      await appWindow.setFullscreen(true);
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen().catch(() => {});
      }
      isFullscreen.value = true;
    } else {
      if (document.fullscreenElement) {
        await document.exitFullscreen().catch(() => {});
      }
      await appWindow.setFullscreen(false);
      await appWindow.setDecorations(false).catch(() => {});
      isFullscreen.value = false;
    }
  } catch (e) {
    console.warn('Tauri setFullscreen API failed, attempting DOM Fullscreen:', e);
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        isFullscreen.value = true;
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
        isFullscreen.value = false;
      }
    } catch (domErr) {
      console.error('DOM Fullscreen failed:', domErr);
    }
  }
};

const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'F11' || e.code === 'F11') {
    e.preventDefault();
    e.stopPropagation();
    toggleFullscreen();
  }
};

onMounted(async () => {
  await checkFullscreenState();
  window.addEventListener('keydown', handleKeyDown, true);
  window.addEventListener('resize', checkFullscreenState);
  document.addEventListener('fullscreenchange', checkFullscreenState);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown, true);
  window.removeEventListener('resize', checkFullscreenState);
  document.removeEventListener('fullscreenchange', checkFullscreenState);
});

const minimize = () => appWindow.minimize();
const toggleMaximize = () => appWindow.toggleMaximize();
const close = () => appWindow.close();

const goBack = () => router.back();
const goForward = () => router.forward();

const isActive = (name: string) => route.name === name || route.path.startsWith(`/${name}`);
</script>

<template>
  <nav class="app-bar bg-background border-b border-white/5 fixed top-0 left-0 right-0 z-[100] flex items-center justify-between select-none h-10">
    <!-- Región de arrastre absoluta -->
    <div data-tauri-drag-region class="absolute inset-0 z-[-1] cursor-default"></div>

    <!-- Left Side: Logo & Navigation -->
    <div class="flex items-center gap-4 px-4 h-full min-w-[200px]">
      <div v-if="authStore.isAuthenticated" class="flex items-center gap-2 pointer-events-none">
        <img src="/icon.png" alt="Logo" class="w-5 h-5 object-contain" />
        <span class="text-xs font-semibold tracking-wider text-textGray uppercase">Deeztracker</span>
      </div>

      <div v-if="authStore.isAuthenticated" class="flex items-center gap-1 ml-4">
        <button 
          @click="goBack"
          class="no-drag w-7 h-7 flex items-center justify-center rounded-full bg-black/20 text-textGray hover:text-white hover:bg-black/40 transition-all"
          :title="t('app_bar.back')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <button 
          @click="goForward"
          class="no-drag w-7 h-7 flex items-center justify-center rounded-full bg-black/20 text-textGray hover:text-white hover:bg-black/40 transition-all"
          :title="t('app_bar.forward')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    </div>

    <!-- Center: Main Navigation (Solo si está autenticado) -->
    <div v-if="authStore.isAuthenticated" class="flex items-center gap-2 h-full">
      <button 
        @click="router.push('/dashboard')"
        class="no-drag flex items-center gap-2 px-3 h-8 rounded-lg transition-all font-medium text-xs group"
        :class="isActive('dashboard') ? 'bg-primary/10 text-primary' : 'text-textGray hover:text-white hover:bg-white/5'"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        <span>{{ t('nav.home') }}</span>
      </button>
      
      <button 
        @click="router.push('/search')"
        class="no-drag flex items-center gap-2 px-3 h-8 rounded-lg transition-all font-medium text-xs group"
        :class="isActive('search') ? 'bg-primary/10 text-primary' : 'text-textGray hover:text-white hover:bg-white/5'"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <span>{{ t('nav.search') }}</span>
      </button>

      <button 
        @click="router.push('/library')"
        class="no-drag flex items-center gap-2 px-3 h-8 rounded-lg transition-all font-medium text-xs group"
        :class="isActive('library') ? 'bg-primary/10 text-primary' : 'text-textGray hover:text-white hover:bg-white/5'"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
        <span>{{ t('library.title') }}</span>
      </button>
    </div>

    <!-- Right Side: Settings & Window Controls -->
    <div class="flex items-center h-full min-w-[200px] justify-end">
      <!-- Settings Icon (Solo si está autenticado) -->
      <button 
        v-if="authStore.isAuthenticated"
        @click="isSettingsOpen = true"
        class="no-drag w-10 h-full flex items-center justify-center hover:bg-white/5 text-textGray hover:text-white transition-colors border-r border-white/5"
        :title="t('app_bar.settings')"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
      </button>

      <!-- Window Controls (Siempre visibles) -->
      <div class="flex items-center h-full">
        <button 
          @click="toggleFullscreen"
          class="no-drag w-10 h-full flex items-center justify-center hover:bg-white/5 text-textGray transition-colors"
          :title="t('app_bar.fullscreen')"
          :aria-label="t('app_bar.fullscreen')"
        >
          <svg v-if="!isFullscreen" xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>
        </button>
        <button 
          @click="minimize"
          class="no-drag w-10 h-full flex items-center justify-center hover:bg-white/5 text-textGray transition-colors"
          :title="t('app_bar.minimize')"
          :aria-label="t('app_bar.minimize')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </button>
        <button 
          @click="toggleMaximize"
          class="no-drag w-10 h-full flex items-center justify-center hover:bg-white/5 text-textGray transition-colors"
          :title="t('app_bar.maximize')"
          :aria-label="t('app_bar.maximize')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="5" y="5" rx="1"/></svg>
        </button>
        <button 
          @click="close"
          class="no-drag w-10 h-full flex items-center justify-center hover:bg-red-500/80 hover:text-white text-textGray transition-colors"
          :title="t('app_bar.close')"
          :aria-label="t('app_bar.close')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    </div>
    
    <!-- Settings Modal -->
    <SettingsModal :is-open="isSettingsOpen" @close="isSettingsOpen = false" />
  </nav>
</template>

<style scoped>
.app-bar {
  -webkit-app-region: drag;
}

.no-drag {
  -webkit-app-region: no-drag;
}

button {
  cursor: pointer;
}
</style>
