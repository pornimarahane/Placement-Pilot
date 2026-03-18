<template>
  <v-container class="fill-height">
    <v-row justify="center">
      <v-col cols="12" sm="8" md="6">
        <v-card class="pa-8 elevation-4 rounded-lg">
          <v-card-title class="text-h5 font-weight-bold primary--text">
            <v-icon left color="primary">mdi-account-group</v-icon>
            Join Your College
          </v-card-title>
          
          <v-card-text class="mt-2 text-body-1">
            Enter the unique 6-character code provided by your Training & Placement Officer (TPO) to access campus-exclusive drives.
          </v-card-text>

          <v-text-field
            v-model="code"
            label="College Invite Code"
            placeholder="e.g. AB12CD"
            outlined
            dense
            class="mt-6"
            @keyup.enter="joinCollege"
            prepend-inner-icon="mdi-ticket-confirmation"
          ></v-text-field>

          <v-btn 
            color="primary" 
            block 
            large 
            depressed
            class="mt-4 font-weight-bold" 
            @click="joinCollege" 
            :loading="loading"
          >
            Link to College
          </v-btn>
          
          <v-btn text block small color="grey darken-1" class="mt-2" @click="$router.go(-1)">
            Back
          </v-btn>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import axios from 'axios';

export default {
  name: 'CollegeStudentJoin',
  data: () => ({ 
    code: '', 
    loading: false 
  }),
  computed: {
    token() {
      return this.$store.getters.token;
    }
  },
  methods: {
    async joinCollege() {
      if (!this.code) {
        return; // Add a simple toast or alert here if needed
      }

      this.loading = true;
      try {
        await axios.post('http://localhost:5000/api/college/join', 
          { code: this.code.toUpperCase() }, 
          { headers: { Authorization: `Bearer ${this.token}` } }
        );
        
        // Push to Student Dashboard after successful join
        this.$router.push('/dashboard'); 
      } catch (err) {
        // More professional error handling
        const errorMsg = err.response?.data?.message || 'Invalid code or server error';
        alert(errorMsg);
      } finally { 
        this.loading = false; 
      }
    }
  }
}
</script>