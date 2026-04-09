<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from './features/auth/stores/useAuthStore';
import { useSettingsStore } from './features/dashboard/stores/useSettingsStore';
import { useLibraryStore } from './features/library/stores/useLibraryStore';
import { useDownloadStore } from './features/library/stores/useDownloadStore';
import { usePlaybackStore } from './features/playback/stores/usePlaybackStore';
import { useI18n } from 'vue-i18n';
import AppBar from './components/AppBar.vue';

const router = useRouter();
const authStore = useAuthStore();
const settingsStore = useSettingsStore();
const libraryStore = useLibraryStore();
const downloadStore = useDownloadStore();
const playbackStore = usePlaybackStore();
const { locale } = useI18n();

onMounted(async () => {
  // Initialize library (favorites and playlists)
  await libraryStore.init();
  // Initialize download store
  await downloadStore.init();
  // Initialize OS Media Control listeners
  playbackStore.initMediaControls();
  // Set initial locale from saved settings
  locale.value = settingsStore.language;
});

// Watch for offline mode and redirect
watch(() => authStore.isOfflineMode, (isOffline) => {
  if (isOffline) {
    router.push({ name: 'library' });
  }
});
</script>

<template>
  <div v-if="!authStore.isInitialized" class="min-h-screen bg-background flex items-center justify-center">
     <div class="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
  </div>
  <div v-else class="min-h-screen bg-background text-white">
    <AppBar />
    <router-view />
  </div>
</template>

<style>

::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.1);
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.1);
}
</style>
