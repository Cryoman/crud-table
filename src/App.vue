<template>
  <v-app>
    <v-main class="pa-6">
      <v-container>
        <h1 class="text-h4 mb-6">Справочник пользователей</h1>
        <ApplicantTable />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import ApplicantTable from '@/components/ApplicantTable.vue';
</script>

