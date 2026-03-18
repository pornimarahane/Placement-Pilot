import Vue from 'vue';
import VueRouter from 'vue-router';

Vue.use(VueRouter);


import Auth from '../views/Auth.vue';
import SelectMode from '../views/SelectMode.vue';

// 3. Define Routes
const routes = [
  {
    path: '/',
    name: 'SelectMode',
    component: SelectMode,
    meta: { title: 'Select Portal' }
  },
  {
    path: '/auth',
    name: 'Auth',
    component: Auth,
    props: route => ({ type: route.query.type }),
    meta: { title: 'Login' }
  },
  {
    path: '/recruiter-dashboard',
    name: 'RecruiterDashboard',
    component: () => import('../views/RecruiterDashboard.vue'),
    meta: { title: 'Recruiter Dashboard', requiresAuth: true }
  },
  

{ 
  path: '/college-dashboard', 
  name: 'CollegeAdminDashboard',
  component: () => import('../views/CollegeAdminDashboard.vue'),
  meta: { title: 'College Admin Portal', requiresAuth: true }
},
{ 
  path: '/students', 
  name: 'ManageStudents',
  component: () => import('../views/CollegeAdminDashboard.vue'), 
  meta: { title: 'Manage Students', requiresAuth: true }
},
{ 
  path: '/admin-campus-drives', 
  name: 'AdminCampusDrives',
  component: () => import('../views/CollegeAdminDashboard.vue'), 
  meta: { title: 'Campus Drives', requiresAuth: true }
},
{ 
  path: '/reports', 
  name: 'PlacementReports',
  component: () => import('../views/CollegeAdminDashboard.vue'), 
  meta: { title: 'Reports', requiresAuth: true }
},
  {
    path: '/college-dashboard',
    name: 'CollegeAdminDashboard',
    component: () => import('../views/CollegeAdminDashboard.vue'),
    meta: { title: 'College Admin Portal', requiresAuth: true }
  },

  
{
  path: '/campus-drives',
  name: 'CampusDrives',
  
  component: () => import('../views/CampusDrives.vue'),
  meta: { 
    title: 'Campus Placement Drives', 
    requiresAuth: true 
  }
},


  {
    path: '/post-job',
    name: 'PostJob',
    component: () => import('../views/PostJob.vue'),
    meta: { title: 'Post a New Job', requiresAuth: true }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../views/Dashboard.vue'),
    meta: { title: 'Dashboard', requiresAuth: true }
  },
  {
    path: '/jobs',
    name: 'JobDiscovery',
    component: () => import('../views/JobDiscovery.vue'),
    meta: { title: 'Job Discovery', requiresAuth: true }
  },
  {
    path: '/skills',
    name: 'SkillAnalysis',
    component: () => import('../views/SkillAnalysis.vue'),
    meta: { title: 'Skills', requiresAuth: true }
  },
  {
    path: '/interview',
    name: 'MockInterview',
    component: () => import('../views/MockInterview.vue'),
    meta: { title: 'Mock Interview', requiresAuth: true }
  },
  {
    path: '/resume',
    name: 'ResumeOptimization',
    component: () => import('../views/ResumeOptimization.vue'),
    meta: { title: 'Resume', requiresAuth: true }
  }
];

// 4. Create Router Instance (Note: 'mode: history' instead of 'createWebHistory')
const router = new VueRouter({
  mode: 'history',
  base: import.meta.env.BASE_URL, 
  routes
});

// 5. Global Navigation Guard
router.beforeEach((to, from, next) => {
  const user = localStorage.getItem('user');
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth);

  // Set document title dynamically
  if (to.meta.title) {
    document.title = `Placement Pilot | ${to.meta.title}`;
  }

  if (requiresAuth && !user) {
    next({ name: 'Auth' }); // Cleaner way to redirect
  } else {
    next();
  }
});

export default router;