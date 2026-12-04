import { createApp } from 'vue'
import './design-system/tokens.css'
import './design-system/base.css'
import './design-system/components.css'
import App from './App.vue'
import { revealDirective } from './directives/reveal.js'

const app = createApp(App)
app.directive('reveal', revealDirective)
app.mount('#app')
