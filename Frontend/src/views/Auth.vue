<template>
  <v-container class="fill-height" fluid>
    <v-row align="center" justify="center">
      <v-col cols="12" sm="8" md="4">
        <v-card class="elevation-12 rounded-lg">
          <v-toolbar color="primary" dark flat>
            <v-toolbar-title class="font-weight-bold">
              {{ isLoginMode ? 'Login' : 'Signup' }} as {{ typeLabel }}
            </v-toolbar-title>
          </v-toolbar>
          
          <v-card-text class="pa-6">
            <v-form @submit.prevent="isLoginMode ? handleLogin() : handleSignup()">
              <v-text-field 
                v-if="!isLoginMode" 
                v-model="name" 
                label="Full Name" 
                prepend-icon="mdi-account-box" 
                outlined
                dense
                required
              ></v-text-field>
              
              <v-text-field 
                v-model="email" 
                label="Email" 
                prepend-icon="mdi-at" 
                type="email" 
                outlined
                dense
                required
              ></v-text-field>

              <v-text-field 
                v-model="password" 
                label="Password" 
                prepend-icon="mdi-lock" 
                type="password" 
                outlined
                dense
                required
              ></v-text-field>
              
              <v-text-field 
                v-if="!isLoginMode && type === 'college-student'" 
                v-model="collegeCode" 
                label="College Invite Code" 
                prepend-icon="mdi-school"
                outlined
                dense
                required
              ></v-text-field>

              <v-alert v-if="error" type="error" border="left" class="mt-3">
                {{ error }}
              </v-alert>
              
              <v-card-actions class="px-0 pt-4">
                <v-btn text small color="secondary" @click="isLoginMode = !isLoginMode">
                  {{ isLoginMode ? 'Need an account?' : 'Already have an account?' }}
                </v-btn>
                <v-spacer></v-spacer>
                <v-btn type="submit" color="primary" depressed :loading="loading">
                  {{ isLoginMode ? 'Login' : 'Sign Up' }}
                </v-btn>
              </v-card-actions>
            </v-form>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  name: 'AuthView',
  props: ['type'], // Passed from router
  data: () => ({
    isLoginMode: true, 
    name: '',
    email: '',
    password: '',
    collegeCode: '',
    error: null,
    loading: false,
  }),
  computed: {
    typeLabel() {
      if (this.type === 'recruiter') return 'Recruiter';
      if (this.type === 'college-admin') return 'College Admin';
      return 'Student';
    }
  },
  methods: {
    async handleLogin() {
      this.loading = true;
      this.error = null;
      try {
        // Accessing the Vuex action via dispatch
        await this.$store.dispatch('login', { 
          email: this.email, 
          password: this.password 
        });
        this.redirectUser();
      } catch (err) {
        this.error = err.response?.data?.message || 'Failed to log in.';
      } finally {
        this.loading = false;
      }
    },
    async handleSignup() {
      this.loading = true;
      this.error = null;
      try {
        await this.$store.dispatch('signup', { 
          name: this.name, 
          email: this.email, 
          password: this.password,
          role: this.type || 'student',
          collegeCode: this.collegeCode
        });
        this.redirectUser();
      } catch (err) {
        this.error = err.response?.data?.message || 'Failed to sign up.';
      } finally {
        this.loading = false;
      }
    },
    redirectUser() {
      
      const role = this.$store.getters.userRole;

      if (role === 'recruiter') {
        this.$router.push('/recruiter-dashboard');
      } else if (role === 'college-admin') {
        this.$router.push('/college-dashboard');
      } else {
        this.$router.push('/dashboard'); 
      }
    }
  }
};
</script>