<template>
  <v-container class="fill-height grey lighten-4" fluid>
    <v-row align="center" justify="center">
      <v-col cols="12" sm="8" md="5" lg="4">
        <v-card class="elevation-12 pa-10 text-center rounded-xl overflow-hidden">
          
          <v-avatar color="primary lighten-4" size="80" class="mb-6">
            <v-icon color="primary" size="48">mdi-rocket-launch</v-icon>
          </v-avatar>
          
          <h1 class="text-h3 font-weight-black primary--text mb-2">PlacementPilot</h1>
          <p class="text-subtitle-1 grey--text text--darken-2 mb-10">
            Welcome ! Choose your portal to begin.
          </p>

          <v-divider class="mb-10"></v-divider>

          <v-expand-x-transition mode="out-in">
            <div v-if="!showCollegeOptions" key="main">
              <v-btn 
                block 
                x-large 
                color="primary" 
                depressed
                class="mb-6 py-8 rounded-lg font-weight-bold text-h6" 
                @click="goTo('student')"
              >
                <v-icon left size="28">mdi-school</v-icon> 
                Student Mode
              </v-btn>

              <v-btn 
                block 
                x-large 
                color="secondary" 
                depressed
                outlined
                class="mb-6 py-8 rounded-lg font-weight-bold text-h6" 
                @click="showCollegeOptions = true"
              >
                <v-icon left size="28">mdi-domain</v-icon> 
                College Mode
              </v-btn>

              <v-btn 
                block 
                x-large 
                color="success" 
                depressed
                class="mb-4 py-8 rounded-lg font-weight-bold text-h6" 
                @click="goTo('recruiter')"
              >
                <v-icon left size="28">mdi-briefcase-account</v-icon> 
                Recruiter Mode
              </v-btn>
            </div>

            <div v-else key="college">
              <h3 class="text-h5 font-weight-bold mb-8 secondary--text">College Portal Access</h3>
              
              <v-btn 
                block 
                x-large 
                color="info" 
                depressed
                class="mb-6 py-8 rounded-lg font-weight-bold" 
                @click="goTo('college-student')"
              >
                <v-icon left>mdi-account-circle</v-icon>
                College Student Login
              </v-btn>

              <v-btn 
                block 
                x-large 
                color="deep-purple lighten-1" 
                dark 
                depressed
                class="mb-8 py-8 rounded-lg font-weight-bold" 
                @click="goTo('college-admin')"
              >
                <v-icon left>mdi-shield-account</v-icon>
                College Admin Login
              </v-btn>

              <v-btn text color="grey darken-1" class="font-weight-bold" @click="showCollegeOptions = false">
                <v-icon left small>mdi-arrow-left</v-icon> 
                Go Back
              </v-btn>
            </div>
          </v-expand-x-transition>
          
          <div class="mt-12 text-caption grey--text lighten-2">
            Standardized Placement Management System v2.0
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  name: 'SelectMode',
  data: () => ({
    showCollegeOptions: false
  }),
  methods: {
    goTo(mode) {
      this.$router.push({ name: 'Auth', query: { type: mode } });
    }
  }
};
</script>