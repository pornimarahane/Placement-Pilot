<template>
  <v-container fluid class="pa-6 grey lighten-5 fill-height align-start">
    <v-row>
      <v-col cols="12">
        <h1 class="text-h4 font-weight-bold primary--text mb-2">Mock Interview Practice</h1>
        <p class="text-subtitle-1 grey--text text--darken-2 mb-6">
          Prepare for your dream company by practicing with our curated question sets.
        </p>
      </v-col>
    </v-row>

    <v-row v-if="!questions && selectedType !== 'technical'" justify="center">
      <v-col cols="12" md="10" lg="8">
        <v-card elevation="4" class="rounded-xl overflow-hidden">
          <v-toolbar color="primary" dark flat>
            <v-toolbar-title class="font-weight-bold">Choose an Interview Type</v-toolbar-title>
          </v-toolbar>
          
          <v-card-text class="pa-8">
            <v-row>
              <v-col v-for="type in commonInterviewTypes" :key="type.value" cols="12" md="4">
                <v-card 
                  hover 
                  outlined 
                  class="rounded-lg text-center pa-6 transition-swing" 
                  @click="handleTypeSelection(type.value)"
                >
                  <v-icon size="64" :color="type.color">{{ type.icon }}</v-icon>
                  <h4 class="text-h6 mt-4 font-weight-bold">{{ type.label }}</h4>
                  <p class="text-caption grey--text">Standardized Questions</p>
                </v-card>
              </v-col>

              <v-col cols="12" md="4">
                <v-card 
                  hover 
                  outlined 
                  class="rounded-lg text-center pa-6 transition-swing border-primary" 
                  @click="selectedType = 'technical'"
                >
                  <v-icon size="64" color="primary">mdi-code-tags</v-icon>
                  <h4 class="text-h6 mt-4 font-weight-bold primary--text">Technical</h4>
                  <p class="text-caption grey--text">Role Specific Questions</p>
                </v-card>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row v-if="selectedType === 'technical' && !questions" justify="center">
      <v-col cols="12" md="8" lg="6">
        <v-card elevation="4" class="rounded-xl">
          <v-card-title class="text-h5 d-flex align-center py-4 px-6">
            <v-btn icon color="primary" class="mr-4" @click="resetSelection">
              <v-icon>mdi-arrow-left</v-icon>
            </v-btn>
            Select a Technical Role
          </v-card-title>
          <v-divider></v-divider>
          <v-card-text class="pa-8">
            <v-select
              v-model="selectedRole"
              :items="technicalRoles"
              label="What is your target job role?"
              outlined
              dense
              prepend-inner-icon="mdi-briefcase-search"
              class="mb-4"
            ></v-select>
            <v-btn
              block
              x-large
              color="primary"
              depressed
              class="rounded-lg font-weight-bold"
              :disabled="!selectedRole"
              :loading="isLoading"
              @click="handleRoleSelection"
            >
              Get Questions
            </v-btn>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row v-if="questions" justify="center">
      <v-col cols="12" md="10" lg="8">
        <v-card elevation="4" class="rounded-xl">
          <v-card-title class="text-h5 d-flex align-center py-4 px-6">
            <v-btn icon color="primary" class="mr-4" @click="resetSelection">
              <v-icon>mdi-arrow-left</v-icon>
            </v-btn>
            <span class="text-capitalize">{{ selectedType }} Round</span>
            <v-chip v-if="selectedRole" color="primary lighten-4" text-color="primary" class="ml-4 font-weight-bold" small>
              {{ selectedRole }}
            </v-chip>
          </v-card-title>
          <v-divider></v-divider>
          
          <v-card-text class="pa-6">
            <div v-if="isLoading" class="text-center py-12">
              <v-progress-circular indeterminate color="primary" size="64"></v-progress-circular>
            </div>

            <v-expansion-panels v-else accordion focusable>
              <v-expansion-panel
                v-for="(question, index) in questionsToShow"
                :key="index"
                class="rounded-lg mb-2 border"
              >
                <v-expansion-panel-header class="font-weight-medium">
                  {{ index + 1 }}. {{ question }}
                </v-expansion-panel-header>
                <v-expansion-panel-content class="grey lighten-5 pa-4">
                  <div class="d-flex align-start mb-2">
                    <v-icon color="success" class="mr-2">mdi-lightbulb-on-outline</v-icon>
                    <span class="font-weight-bold success--text">Preparation Tip:</span>
                  </div>
                  <p class="text-body-2 grey--text text--darken-3">
                    Use the <strong>STAR method</strong> (Situation, Task, Action, Result) to frame your response. Ensure you highlight your specific contribution to the outcome.
                  </p>
                </v-expansion-panel-content>
              </v-expansion-panel>
            </v-expansion-panels>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import api from '@/services/api';

export default {
  name: 'MockInterview',
  data() {
    return {
      isLoading: false,
      selectedType: null, 
      selectedRole: null, 
      questions: null, 
      commonInterviewTypes: [
        { label: 'Behavioral', value: 'behavioural', icon: 'mdi-account-star', color: 'info' },
        { label: 'HR Round', value: 'hr', icon: 'mdi-account-tie', color: 'success' },
      ],
      technicalRoles: [
        'Web Developer',
        'Full Stack Developer',
        'Automation Engineer',
        'Data Analyst',
        'Software Tester'
      ]
    };
  },
  computed: {
    questionsToShow() {
      if (!this.questions || !this.selectedType) {
        return [];
      }
      return this.questions[this.selectedType] || [];
    }
  },
  methods: {
    async fetchQuestions(role) {
      this.isLoading = true;
      this.questions = null;
      try {
        const response = await api.get(`/interview/questions/${role}`);
        this.questions = response.data;
      } catch (error) {
        console.error("Failed to fetch interview questions:", error);
      } finally {
        this.isLoading = false;
      }
    },
    handleTypeSelection(type) {
      this.selectedType = type;
      // Defaulting to a general set or the first role for non-technical rounds
      this.fetchQuestions('Web Developer');
    },
    handleRoleSelection() {
      if (!this.selectedRole) return;
      this.fetchQuestions(this.selectedRole);
    },
    resetSelection() {
      this.selectedType = null;
      this.selectedRole = null;
      this.questions = null;
      this.isLoading = false;
    }
  }
};
</script>