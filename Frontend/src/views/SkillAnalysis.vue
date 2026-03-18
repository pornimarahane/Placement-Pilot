<template>
  <v-container fluid class="pa-6 grey lighten-5 fill-height align-start">
    <div v-if="!analysisComplete" style="width: 100%">
      <v-row justify="center">
        <v-col cols="12" md="8" lg="6">
          <v-card elevation="4" class="text-center pa-10 rounded-xl">
            <v-avatar color="primary lighten-4" size="80" class="mb-6">
              <v-icon color="primary" size="48">mdi-chart-bar</v-icon>
            </v-avatar>
            <v-card-title class="text-h4 font-weight-bold primary--text mb-4 justify-center">
              Analyze Your Skills
            </v-card-title>
            <v-card-subtitle class="text-body-1 mb-8">
              Select one of your applied jobs to generate a personalized AI learning roadmap.
            </v-card-subtitle>

            <div v-if="isLoadingTitles" class="py-10">
              <v-progress-circular indeterminate color="primary" size="50"></v-progress-circular>
            </div>
            
            <div v-else-if="error">
              <v-alert type="error" text class="mb-6 rounded-lg">{{ error }}</v-alert>
              <v-btn color="primary" depressed large class="rounded-lg" @click="$router.push('/jobs')">
                Browse Jobs to Apply
              </v-btn>
            </div>

            <div v-else>
              <v-select
                v-model="selectedJobTitle"
                :items="appliedJobTitles"
                label="Select a Job Title to Analyze"
                outlined
                dense
                prepend-inner-icon="mdi-briefcase"
                class="mb-6"
              ></v-select>
              <v-btn
                x-large
                block
                color="primary"
                depressed
                class="rounded-lg font-weight-bold"
                :disabled="!selectedJobTitle"
                :loading="isLoadingAnalysis"
                @click="fetchSkillAnalysis"
              >
                <v-icon left>mdi-auto-fix</v-icon>
                Generate My Roadmap
              </v-btn>
            </div>
          </v-card>
        </v-col>
      </v-row>
    </div>

    <div v-else style="width: 100%">
      <v-row>
        <v-col cols="12">
          <v-btn text color="primary" class="mb-4" @click="analysisComplete = false">
            <v-icon left>mdi-arrow-left</v-icon> Change Role
          </v-btn>
          <h1 class="text-h4 font-weight-bold primary--text mb-2">Skills & Learning</h1>
          <p class="text-subtitle-1 grey--text text--darken-2 mb-6">
            Personalized learning roadmap for: <span class="font-weight-black">{{ selectedJobTitle }}</span>
          </p>

          <v-card elevation="4" class="rounded-xl overflow-hidden">
            <v-tabs v-model="currentTab" color="primary" centered grow background-color="white">
              <v-tab href="#skills">Skills Overview</v-tab>
              <v-tab href="#learning">Learning Resources</v-tab>
            </v-tabs>

            <v-divider></v-divider>

            <v-card-text class="pa-6">
              <v-tabs-items v-model="currentTab">
                <v-tab-item value="skills">
                  <v-row>
                    <v-col cols="12" md="6">
                      <v-card outlined class="rounded-lg pa-4">
                        <v-card-title class="text-h6 font-weight-bold success--text">
                          <v-icon left color="success">mdi-check-circle</v-icon> Skills You Have
                        </v-card-title>
                        <v-card-text>
                          <v-chip
                            v-for="skill in skillsYouHave"
                            :key="skill.name"
                            class="ma-1 font-weight-medium"
                            color="success"
                            outlined
                            label
                          >
                            <v-icon left small>mdi-check</v-icon>
                            {{ skill.name }}
                          </v-chip>
                          <p v-if="skillsYouHave.length === 0" class="grey--text pt-4">
                            No matching skills found in your profile for this specific role.
                          </p>
                        </v-card-text>
                      </v-card>
                    </v-col>

                    <v-col cols="12" md="6">
                      <v-card outlined class="rounded-lg pa-4">
                        <v-card-title class="text-h6 font-weight-bold warning--text">
                          <v-icon left color="warning">mdi-alert-circle</v-icon> Skills To Learn
                        </v-card-title>
                        <v-card-text>
                          <v-chip
                            v-for="skill in skillsToLearn"
                            :key="skill.name"
                            class="ma-1 font-weight-medium"
                            color="warning"
                            outlined
                            label
                          >
                            <v-icon left small>mdi-school</v-icon>
                            {{ skill.name }}
                          </v-chip>
                          <p v-if="skillsToLearn.length === 0" class="grey--text pt-4">
                            Great! You have all the core skills for this job.
                          </p>
                        </v-card-text>
                      </v-card>
                    </v-col>
                  </v-row>
                </v-tab-item>

                <v-tab-item value="learning">
                  <div class="d-flex align-center mb-6">
                    <h2 class="text-h5 font-weight-bold">Curated Resources</h2>
                    <v-spacer></v-spacer>
                  </div>

                  <v-alert v-if="skillsToLearn.length === 0" type="success" text class="rounded-lg">
                    Perfect match! You already possess all the required skills for this role.
                  </v-alert>

                  <v-expansion-panels v-else accordion focusable>
                    <v-expansion-panel v-for="skill in skillsToLearn" :key="skill.name" class="rounded-lg mb-3 border">
                      <v-expansion-panel-header class="font-weight-bold py-4">
                        <template v-slot:default>
                          <v-row no-gutters align="center">
                            <v-col cols="6">
                              <v-icon left color="warning">mdi-school</v-icon>
                              {{ skill.name }}
                            </v-col>
                            <v-col cols="6" class="text-right pr-4">
                              <v-btn
                                small
                                depressed
                                color="primary lighten-4"
                                class="primary--text font-weight-bold"
                                @click.stop="openAssessmentDialog(skill.name)"
                              >
                                Take Assessment
                              </v-btn>
                            </v-col>
                          </v-row>
                        </template>
                      </v-expansion-panel-header>

                      <v-expansion-panel-content class="grey lighten-5 pa-4">
                        <h3 class="text-subtitle-1 font-weight-bold mb-4 primary--text">Recommended for You:</h3>
                        <v-row v-if="skill.resources && skill.resources.length > 0">
                          <v-col v-for="resource in skill.resources" :key="resource.id" cols="12" sm="6" md="4">
                            <v-card class="rounded-lg h-100 elevation-1" hover :href="resource.url" target="_blank">
                              <v-img :src="resource.thumbnail" height="140px" cover></v-img>
                              <v-card-title class="text-subtitle-2 font-weight-bold primary--text pb-1">
                                {{ resource.title }}
                              </v-card-title>
                              <v-card-subtitle class="caption">
                                {{ resource.type }} • {{ resource.difficulty }}
                              </v-card-subtitle>
                            </v-card>
                          </v-col>
                        </v-row>
                        <v-alert v-else type="info" text dense>Searching for new resources...</v-alert>
                      </v-expansion-panel-content>
                    </v-expansion-panel>
                  </v-expansion-panels>
                </v-tab-item>
              </v-tabs-items>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </div>

    <v-dialog v-model="assessmentDialog" max-width="700" persistent>
      <v-card class="rounded-xl pa-4">
        <v-card-title class="text-h5 primary--text font-weight-bold">
          Assess: {{ assessmentSkill }}
        </v-card-title>
        
        <v-card-text v-if="isAssessing" class="text-center py-10">
          <v-progress-circular indeterminate color="primary" size="64"></v-progress-circular>
          <p class="mt-4 text-h6 grey--text">AI is generating your quiz...</p>
        </v-card-text>

        <v-card-text v-else-if="assessmentQuestions.length > 0">
          <div class="mb-4 d-flex align-center">
            <span class="font-weight-bold">Question {{ currentQuestionIndex + 1 }}/{{ assessmentQuestions.length }}</span>
            <v-spacer></v-spacer>
            <v-progress-linear :value="((currentQuestionIndex + 1) / assessmentQuestions.length) * 100" color="primary" rounded></v-progress-linear>
          </div>
          <p class="text-h6 mb-6">{{ assessmentQuestions[currentQuestionIndex].question }}</p>
          
          <v-radio-group v-model="selectedAnswer">
            <v-card
              v-for="(option, i) in assessmentQuestions[currentQuestionIndex].options"
              :key="i"
              outlined
              class="mb-3 rounded-lg"
              :color="selectedAnswer === option ? 'primary lighten-5' : ''"
            >
              <v-radio :label="option" :value="option" class="pa-4 ma-0"></v-radio>
            </v-card>
          </v-radio-group>
        </v-card-text>

        <v-card-actions class="px-6 pb-6">
          <v-btn text color="grey darken-1" @click="closeAssessmentDialog" :disabled="isAssessing">Cancel</v-btn>
          <v-spacer></v-spacer>
          <v-btn
            color="primary"
            depressed
            large
            class="rounded-lg"
            @click="submitAnswer"
            :disabled="!selectedAnswer || isAssessing"
          >
            {{ currentQuestionIndex < assessmentQuestions.length - 1 ? 'Next Question' : 'Finish Quiz' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="resultsDialog" max-width="500">
      <v-card class="text-center pa-8 rounded-xl">
        <v-card-title class="text-h5 font-weight-bold justify-center primary--text">Assessment Result</v-card-title>
        <v-card-text>
          <v-progress-circular
            :value="overallScore"
            :color="resultColor"
            size="150"
            width="15"
            class="my-6"
          >
            <span class="text-h4 font-weight-black">{{ overallScore }}%</span>
          </v-progress-circular>
          <p class="text-h6 mb-2">You got {{ correctAnswers }} correct!</p>
          <v-alert :type="resultType" text class="mt-4 rounded-lg">
            {{ resultMessage }}
          </v-alert>
        </v-card-text>
        <v-card-actions class="justify-center">
          <v-btn color="primary" x-large depressed class="rounded-lg px-10" @click="closeResultsDialog">Got it</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" bottom right timeout="3000">
      {{ snackbar.text }}
      <v-btn text @click="snackbar.show = false">Close</v-btn>
    </v-snackbar>
  </v-container>
</template>

<script>
import api from '@/services/api';

export default {
  name: 'SkillAnalysis',
  data() {
    return {
      isLoadingTitles: true,
      appliedJobTitles: [], // This will now hold just the strings for the dropdown
      selectedJobTitle: null,
      isLoadingAnalysis: false,
      analysisComplete: false,
      error: null,
      skillsYouHave: [],
      skillsToLearn: [],
      currentTab: 'skills',
      isAssessing: false,
      assessmentSkill: null,
      assessmentDialog: false,
      resultsDialog: false,
      assessmentQuestions: [],
      currentQuestionIndex: 0,
      selectedAnswer: null,
      correctAnswers: 0,
      snackbar: { show: false, text: '', color: 'success' },
    };
  },
  computed: {
    overallScore() {
      if (!this.assessmentQuestions.length) return 0;
      return Math.round((this.correctAnswers / this.assessmentQuestions.length) * 100);
    },
    resultColor() {
      if (this.overallScore >= 75) return 'success';
      if (this.overallScore >= 50) return 'warning';
      return 'error';
    },
    resultType() {
      if (this.overallScore >= 75) return 'success';
      if (this.overallScore >= 50) return 'warning';
      return 'error';
    },
    resultMessage() {
      if (this.overallScore >= 75) return 'Impressive! You have a solid grasp of this skill.';
      if (this.overallScore >= 50) return 'Good work! A bit more practice and you will be a pro.';
      return 'Consider reviewing the resources above to improve your score.';
    }
  },
  async created() {
    await this.fetchAppliedJobs(); // Changed function call
  },
  methods: {
    async fetchAppliedJobs() {
      this.isLoadingTitles = true;
      this.error = null;
      try {
        // We use the route we just created in the backend
        const response = await api.get('/user/applied-jobs');
        
        // Map the full job objects to just their titles for the v-select
        this.appliedJobTitles = response.data.map(job => job.title);

        if (this.appliedJobTitles.length === 0) {
          this.error = 'Please apply for a job first to see a skill analysis.';
        }
      } catch (err) {
        console.error("Fetch Titles Error:", err);
        this.error = 'Unable to fetch your applied jobs.';
      } finally {
        this.isLoadingTitles = false;
      }
    },
    async fetchSkillAnalysis() {
      this.isLoadingAnalysis = true;
      try {
        const response = await api.post('/skills/analyze', { jobTitle: this.selectedJobTitle });
        this.skillsYouHave = response.data.skillsYouHave;
        this.skillsToLearn = response.data.skillsToLearn;
        this.analysisComplete = true;
      } catch (err) {
        this.showSnackbar('Analysis failed.', 'error');
      } finally {
        this.isLoadingAnalysis = false;
      }
    },
    async openAssessmentDialog(skillName) {
      this.assessmentSkill = skillName;
      this.assessmentDialog = true;
      this.isAssessing = true;
      this.assessmentQuestions = [];
      this.currentQuestionIndex = 0;
      this.selectedAnswer = null;
      this.correctAnswers = 0;
      try {
        const response = await api.get('/skills/assessment', {
          params: { skill: this.assessmentSkill, jobTitle: this.selectedJobTitle }
        });
        this.assessmentQuestions = response.data;
      } catch (error) {
        this.showSnackbar('Assessment unavailable.', 'error');
        this.assessmentDialog = false;
      } finally {
        this.isAssessing = false;
      }
    },
    submitAnswer() {
      const current = this.assessmentQuestions[this.currentQuestionIndex];
      if (this.selectedAnswer === current.correctAnswer) this.correctAnswers++;
      
      if (this.currentQuestionIndex < this.assessmentQuestions.length - 1) {
        this.currentQuestionIndex++;
        this.selectedAnswer = null;
      } else {
        this.assessmentDialog = false;
        this.resultsDialog = true;
      }
    },
    closeAssessmentDialog() { this.assessmentDialog = false; },
    closeResultsDialog() { this.resultsDialog = false; },
    showSnackbar(text, color = 'success') {
      this.snackbar = { show: true, text, color };
    }
  }
}
</script>