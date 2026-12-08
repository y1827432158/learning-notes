import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import HomeWorkspace from './components/HomeWorkspace.vue'
import CircuitCalc from './components/CircuitCalc.vue'
import ExerciseBoard from './components/ExerciseBoard.vue'
import ExerciseItem from './components/ExerciseItem.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('HomeWorkspace', HomeWorkspace)
    app.component('CircuitCalc', CircuitCalc)
    app.component('ExerciseBoard', ExerciseBoard)
    app.component('ExerciseItem', ExerciseItem)
  }
} satisfies Theme
