const routes = [
  {
    path: '/',
    component: () => import('../layouts/MainLayout.vue'),
    children: [
      { path: '', name: 'home', component: () => import('../pages/HomePage.vue') },
      { path: 'timer', name: 'timer', component: () => import('../pages/TimerPage.vue') },
      {
        path: 'learn',
        component: () => import('../pages/LearnShell.vue'),
        children: [
          { path: '', name: 'learn', component: () => import('../pages/LearnPage.vue') },
          { path: 'cross', name: 'learn-cross', component: () => import('../pages/LearnCrossPage.vue') },
          {
            path: ':category',
            name: 'learn-category',
            component: () => import('../pages/LearnCategoryPage.vue')
          },
          {
            path: ':category/:caseId',
            name: 'learn-case',
            component: () => import('../pages/LearnCasePage.vue')
          }
        ]
      }
    ]
  }
]

export default routes