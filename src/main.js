import { createApp } from 'vue';
import { createPinia } from 'pinia';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';
import App from './App.vue';
import { makeRouter } from './router';
import '../scss/main.scss';

const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

const app = createApp(App);
app.use(pinia);
const router = makeRouter(pinia);
app.use(router);
router.isReady().then(() => app.mount('#app'));
