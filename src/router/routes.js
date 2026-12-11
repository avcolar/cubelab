// Static imports: app is bundled locally, and lazy chunks added a delay on every first tab switch.
import MainLayout from '../layouts/MainLayout.vue'
import HomePage from '../pages/HomePage.vue'
import TimerPage from '../pages/TimerPage.vue'
import LearnShell from '../pages/LearnShell.vue'
import LearnPage from '../pages/LearnPage.vue'
import LearnCrossPage from '../pages/LearnCrossPage.vue'
import LearnCategoryPage from '../pages/LearnCategoryPage.vue'
import LearnCasePage from '../pages/LearnCasePage.vue'

const routes = [
  {
    path: '/',
    component: MainLayout,
    children: [
      { path: '', name: 'home', component: HomePage },
      { path: 'timer', name: 'timer', component: TimerPage },
      {
        path: 'learn',
        component: LearnShell,
        children: [
          { path: '', name: 'learn', component: LearnPage },
          { path: 'cross', name: 'learn-cross', component: LearnCrossPage },
          {
            path: ':category',
            name: 'learn-category',
            component: LearnCategoryPage
          },
          {
            path: ':category/:caseId',
            name: 'learn-case',
            component: LearnCasePage
          }
        ]
      }
    ]
  }
]

export default routes