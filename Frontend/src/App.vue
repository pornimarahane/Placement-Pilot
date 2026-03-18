<template>
  <v-app>
    <v-navigation-drawer 
      v-if="isLoggedIn && currentUser" 
      v-model="drawer" 
      app 
      color="primary"
      dark
      floating
    >
      <v-list-item class="pa-4">
        <v-list-item-content>
          <v-list-item-title class="text-h6 font-weight-black">
            PlacementPilot
          </v-list-item-title>
          <v-list-item-subtitle>
            {{ roleSubtitle }}
          </v-list-item-subtitle>
        </v-list-item-content>
      </v-list-item>
      
      <v-divider></v-divider>
      
      <v-list nav dense>
        <v-list-item
          v-for="item in filteredMenuItems"
          :key="item.title"
          :to="item.route"
          link
        >
          <v-list-item-icon>
            <v-icon>{{ item.icon }}</v-icon>
          </v-list-item-icon>

          <v-list-item-content>
            <v-list-item-title>{{ item.title }}</v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <v-app-bar v-if="isLoggedIn && currentUser" app flat outlined color="white">
      <v-app-bar-nav-icon color="primary" @click="drawer = !drawer"></v-app-bar-nav-icon>
      <v-toolbar-title class="primary--text font-weight-bold">
        {{ currentPageTitle }}
      </v-toolbar-title>
      <v-spacer></v-spacer>
      <v-btn text color="grey darken-2" @click="handleLogout">
        <v-icon left>mdi-logout</v-icon>
        Logout
      </v-btn>
    </v-app-bar>

    <v-main class="grey lighten-5">
      <v-container fluid fill-height class="pa-0">
        <v-row align="center" justify="center" class="fill-height ma-0">
          <v-col cols="12" class="pa-0">
            <transition name="fade" mode="out-in">
              <router-view :key="$route.fullPath"></router-view>
            </transition>
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </v-app>
</template>

<script>
export default {
  name: 'App',
  data: () => ({
    drawer: true
  }),
  computed: {
    // Vue 2 / Vuex accessors
    isLoggedIn() {
      return this.$store.getters.isLoggedIn;
    },
    currentUser() {
      return this.$store.state.user;
    },
    userRole() {
      return this.$store.getters.userRole;
    },
    roleSubtitle() {
      const role = this.userRole;
      if (!role) return 'Welcome';
      return role.charAt(0).toUpperCase() + role.slice(1) + ' Portal';
    },
    currentPageTitle() {
      return this.$route?.meta?.title || 'PlacementPilot';
    },
    filteredMenuItems() {
      const role = this.userRole;
      if (!role) return [];

      if (role === 'recruiter') {
        return [
          { title: 'Dashboard', icon: 'mdi-view-dashboard', route: '/recruiter-dashboard' },
          { title: 'Post a Job', icon: 'mdi-plus-box', route: '/post-job' },
        ];
      }

      if (role === 'college-admin') {
  return [
    { title: 'College Dashboard', icon: 'mdi-school', route: '/college-dashboard' },
    { title: 'Manage Students', icon: 'mdi-account-multiple', route: '/students' },
    { title: 'Campus Drives', icon: 'mdi-domain', route: '/admin-campus-drives' }, 
    { title: 'Reports', icon: 'mdi-file-chart', route: '/reports' },
  ];
}
      if (role === 'college-student') {
        return [
          { title: 'Dashboard', icon: 'mdi-view-dashboard', route: '/dashboard' },
          { title: 'Campus Drives', icon: 'mdi-domain', route: '/campus-drives' }, 
          { title: 'Job Discovery', icon: 'mdi-briefcase-search', route: '/jobs' },
          { title: 'My Skills', icon: 'mdi-certificate', route: '/skills' },
          { title: 'Mock Interview', icon: 'mdi-microphone', route: '/interview' },
        ];
      }

      // Default Student
      return [
        { title: 'Dashboard', icon: 'mdi-view-dashboard', route: '/dashboard' },
        { title: 'Job Discovery', icon: 'mdi-briefcase-search', route: '/jobs' },
        { title: 'Skills', icon: 'mdi-school', route: '/skills' },
        { title: 'Interview', icon: 'mdi-microphone', route: '/interview' },
        { title: 'Resume', icon: 'mdi-file-document-edit', route: '/resume' }
      ];
    }
  },
  methods: {
    handleLogout() {
  localStorage.clear(); // Clear all tokens
  this.$store.dispatch('logout'); // If using Vuex
  
  // The fix: catch the redundant navigation error
  this.$router.push('/').catch(err => {
    if (err.name !== 'NavigationDuplicated') {
      throw err;
    }
  });
}
  }
}
</script>