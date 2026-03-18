<template>
  <v-container fluid class="pa-6 grey lighten-5 fill-height align-start">
    <v-row>
      <v-col cols="12">
        <h1 class="text-h4 font-weight-bold primary--text mb-2">AI Resume Optimizer</h1>
        <p class="text-subtitle-1 grey--text text--darken-2 mb-6">
          Get real-time AI feedback and keyword suggestions to beat the ATS.
        </p>
      </v-col>
    </v-row>

    <v-row justify="center">
      <v-col cols="12" md="10" lg="8">

        <div v-if="!analysis">
          <v-card elevation="3" class="rounded-xl overflow-hidden">
            <v-card-text class="pa-12">
              <v-text-field
                v-model="targetJobTitle"
                label="What job are you targeting? (e.g. Software Engineer)"
                outlined
                prepend-inner-icon="mdi-briefcase-search"
                class="mb-4"
              ></v-text-field>

              <div 
                class="d-flex flex-column align-center justify-center pa-10 rounded-lg"
                style="border: 2px dashed #90CAF9; background-color: #F5F5F5;"
                @dragover.prevent 
                @drop.prevent="handleDrop"
              >
                <div v-if="isLoading" class="text-center">
                  <v-progress-circular indeterminate size="64" color="primary"></v-progress-circular>
                  <p class="mt-6 text-h6 primary--text">Gemini AI is analyzing your profile...</p>
                </div>
                
                <div v-else class="text-center">
                  <v-icon size="100" color="primary lighten-3">mdi-auto-fix</v-icon>
                  <h3 class="text-h5 mt-4 mb-2 font-weight-bold">Upload Your Resume</h3>
                  <v-btn color="primary" x-large depressed class="rounded-pill px-10 mt-4" @click="$refs.fileInput.click()">
                    Analyze with AI
                  </v-btn>
                  <input ref="fileInput" type="file" accept=".pdf" style="display: none" @change="handleFileUpload"/>
                </div>
              </div>
            </v-card-text>
          </v-card>
        </div>

        <div v-else>
          <v-card elevation="3" class="rounded-xl">
            <v-toolbar flat color="white" class="px-4 pt-2">
              <v-toolbar-title class="text-h5 font-weight-bold primary--text">AI Analysis Results</v-toolbar-title>
              <v-spacer></v-spacer>
              <v-btn color="primary" outlined depressed class="rounded-lg" @click="resetAnalysis">Try Again</v-btn>
            </v-toolbar>
            
            <v-card-text class="pa-8">
              <div class="text-center mb-8">
                <v-progress-circular
                  :rotate="-90"
                  :size="150"
                  :width="15"
                  :value="analysis.matchScore"
                  color="primary"
                >
                  <span class="text-h4 font-weight-black">{{ analysis.matchScore }}%</span>
                </v-progress-circular>
                <p class="text-h6 mt-4">{{ analysis.summary }}</p>
              </div>

              <div class="mb-6">
                <p class="text-subtitle-1 font-weight-bold"><v-icon color="warning" left>mdi-alert-circle</v-icon> Keywords to Add:</p>
                <v-chip v-for="skill in analysis.missingSkills" :key="skill" color="warning" outlined label class="ma-1">
                  {{ skill }}
                </v-chip>
              </div>

              <div>
                <p class="text-subtitle-1 font-weight-bold"><v-icon color="success" left>mdi-lightbulb</v-icon> Optimization Tips:</p>
                <v-alert v-for="(tip, i) in analysis.optimizationTips" :key="i" color="info" text dense icon="mdi-check" class="rounded-lg mb-2">
                  {{ tip }}
                </v-alert>
              </div>
            </v-card-text>
          </v-card>
        </div>
      </v-col>
    </v-row>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" bottom right>{{ snackbar.text }}</v-snackbar>
  </v-container>
</template>

<script>
import api from '@/services/api';

export default {
  name: 'ResumeOptimization',
  data() {
    return {
      isLoading: false,
      targetJobTitle: '', // User inputs the job they want
      analysis: null, 
      snackbar: { show: false, text: '', color: 'success' },
    }
  },
  methods: {
    handleFileUpload(event) {
      const file = event.target.files[0];
      if (file) this.analyzeResume(file);
    },
    handleDrop(event) {
      const file = event.dataTransfer.files[0];
      if (file) this.analyzeResume(file);
    },
    async analyzeResume(file) {
      if (!this.targetJobTitle) {
        this.showSnackbar('Please enter a target job title first!', 'warning');
        return;
      }
      this.isLoading = true;

      const formData = new FormData();
      formData.append('resume', file);
      formData.append('jobTitle', this.targetJobTitle);
      formData.append('jobDescription', 'General expectations for ' + this.targetJobTitle);

      try {
        const response = await api.post('/resume/analyze', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        this.analysis = response.data.analysis; 
      } catch (error) {
        this.showSnackbar('AI Analysis failed. Check your API key.', 'error');
      } finally {
        this.isLoading = false;
      }
    },
    resetAnalysis() {
      this.analysis = null;
      this.targetJobTitle = '';
    },
    showSnackbar(text, color = 'success') {
      this.snackbar = { show: true, text, color };
    }
  }
}
</script>