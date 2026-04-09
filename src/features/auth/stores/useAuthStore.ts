import { defineStore } from 'pinia';
import { ref } from 'vue';
import { AuthService } from '../services/authService';
import { usePlaybackStore } from '../../playback/stores/usePlaybackStore';
import { useSettingsStore } from '../../dashboard/stores/useSettingsStore';
import { useNotificationStore } from '../../../stores/useNotificationStore';
import { useI18n } from 'vue-i18n';
import { invoke } from '@tauri-apps/api/core';

const ARL_KEY = 'deeztracker_arl';

export const useAuthStore = defineStore('auth', () => {
  const { t } = useI18n();

  const isAuthenticated = ref(false);
  const isAuthenticating = ref(false);
  const isInitialized = ref(false);
  const isPremium = ref(false);
  const authError = ref<string | null>(null);
  const isOnline = ref(navigator.onLine);
  const isOfflineMode = ref(false);

  const playbackStore = usePlaybackStore();

  // Network listeners
  window.addEventListener('online', async () => {
    isOnline.value = true;
    const notificationStore = useNotificationStore();
    
    const savedArl = localStorage.getItem(ARL_KEY);
    if (savedArl) {
      const success = await login(savedArl, false);
      if (success) {
        isOfflineMode.value = false;
        notificationStore.notify(t('network.online'), 'success');
      }
    }
  });

  window.addEventListener('offline', () => {
    isOnline.value = false;
    isOfflineMode.value = true;
    const notificationStore = useNotificationStore();
    notificationStore.notify(t('network.offline'), 'error');
    
    // Opcional: Podríamos emitir un evento o usar un router aquí si estuviera inyectado, 
    // pero el guard del router se encargará en la próxima navegación.
    // Para redirección inmediata, lo mejor es un watcher en App.vue o MainLayout.vue
  });

  async function login(arl: string, save: boolean = true) {
    if (!arl) return;
    isAuthenticating.value = true;
    authError.value = null;

    try {
      const success = await AuthService.login(arl);
      if (success) {
        isAuthenticated.value = true;
        isOfflineMode.value = false;
        
        // Sync settings with backend now that we are authenticated
        const settingsStore = useSettingsStore();
        await settingsStore.init();

        // Check premium status after successful login
        isPremium.value = await invoke<boolean>("is_premium");
        
        if (save) {
          localStorage.setItem(ARL_KEY, arl);
        }
        return true;
      } else {
        authError.value = 'auth.error_failed';
        if (save) localStorage.removeItem(ARL_KEY);
        return false;
      }
    } catch (e) {
      authError.value = 'auth.error_failed';
      if (save) localStorage.removeItem(ARL_KEY);
      return false;
    } finally {
      isAuthenticating.value = false;
    }
  }

  function logout() {
    playbackStore.stop();
    isAuthenticated.value = false;
    isPremium.value = false;
    isOfflineMode.value = false;
    localStorage.removeItem(ARL_KEY);
  }

  async function init() {
    if (isInitialized.value) return;
    
    const savedArl = localStorage.getItem(ARL_KEY);
    if (savedArl) {
      const success = await login(savedArl, false);
      
      if (!success && !isOnline.value) {
        isOfflineMode.value = true;
        isAuthenticated.value = true;
        authError.value = null;
      }

      // Refresh premium status explicitly if online
      if (isAuthenticated.value && isOnline.value) {
        try {
          isPremium.value = await invoke<boolean>("is_premium");
        } catch (e) {
          console.error("Failed to verify premium on init", e);
        }
      }
    }
    isInitialized.value = true;
  }

  return {
    isAuthenticated,
    isAuthenticating,
    isInitialized,
    isPremium,
    isOnline,
    isOfflineMode,
    authError,
    login,
    logout,
    init
  };
});
