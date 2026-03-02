<template>
  <div>
    <v-card>
      <v-card-title class="d-flex align-center justify-space-between">
        <span>Пользователи</span>
        <v-btn color="primary" prepend-icon="mdi-plus" @click="openCreateDialog">
          Добавить пользователя
        </v-btn>
      </v-card-title>

      <v-card-text>
        <div class="d-flex flex-wrap gap-4 mb-4 align-center">
          <v-text-field
            v-model="searchInput"
            label="Введите имя"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="comfortable"
            hide-details
            style="max-width: 280px"
            @update:model-value="onSearchInputChange"
          />

          <v-select
            :model-value="statusFilter"
            :items="statusItems"
            item-title="label"
            item-value="value"
            label="Статус"
            variant="outlined"
            density="comfortable"
            hide-details
            style="max-width: 200px"
            @update:model-value="onStatusFilterChange"
          />
        </div>

        <v-alert v-if="!loading && !items.length" type="info" variant="tonal" class="mb-4">
          Пользователи не найдены.
        </v-alert>

        <v-skeleton-loader
          v-if="loading && !items.length"
          type="table"
          class="mb-2"
        ></v-skeleton-loader>

        <v-data-table
          v-else
          :items="items"
          :items-per-page="perPage"
          :page="page"
          :headers="headers"
          :items-length="total"
          :loading="loading"
          item-key="id"
          hide-default-footer
        >
          <template #item.status="{ item }">
            <v-chip
              :color="statusColor(item.status)"
              size="small"
              label
              variant="flat"
            >
              {{ statusLabel(item.status) }}
            </v-chip>
          </template>

          <template #item.createdAt="{ item }">
            {{ formatDate(item.createdAt) }}
          </template>

          <template #item.actions="{ item }">
            <v-btn
              icon="mdi-pencil"
              size="small"
              variant="flat"
              color="primary"
              class="mr-1"
              @click="openEditDialog(item)"
            />
            <v-btn
              icon="mdi-delete"
              size="small"
              variant="flat"
              color="error"
              @click="openDeleteDialog(item)"
            />
          </template>

          <template #header.fullName="{ column }">
            <v-btn
              variant="text"
              size="small"
              color="primary"
              class="text-none px-0"
              @click="onSortChange('fullName')"
            >
              {{ column.title }}
              <v-icon v-if="sortBy === 'fullName'">
                {{ sortDir === 'asc' ? 'mdi-arrow-up' : 'mdi-arrow-down' }}
              </v-icon>
            </v-btn>
          </template>

          <template #header.createdAt="{ column }">
            <v-btn
              variant="text"
              size="small"
              color="primary"
              class="text-none px-0"
              @click="onSortChange('createdAt')"
            >
              {{ column.title }}
              <v-icon v-if="sortBy === 'createdAt'">
                {{ sortDir === 'asc' ? 'mdi-arrow-up' : 'mdi-arrow-down' }}
              </v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>

      <v-divider />

      <v-card-actions class="justify-space-between">
        <v-select
          :model-value="perPage"
          :items="[5, 10, 20]"
          label="Пользователей на странице"
          hide-details
          density="compact"
          style="max-width: 140px"
          @update:model-value="onPerPageChange"
        />
        <v-pagination
          v-model="pageModel"
          :length="pageCount"
          :total-visible="7"
          @update:model-value="onPageChange"
        />
      </v-card-actions>
    </v-card>

    <ApplicantFormDialog
      v-model="isDialogOpen"
      :edited="edited"
      @save="saveApplicant"
      @cancel="closeDialog"
    />

    <v-dialog v-model="isDeleteDialogOpen" max-width="420">
      <v-card>
        <v-card-title>Удалить пользователя</v-card-title>
        <v-card-text>
          Вы уверены, что хотите удалить
          <strong>{{ deleteTarget?.fullName }}</strong>?
        </v-card-text>
        <v-card-actions class="justify-end">
          <v-btn variant="text" @click="closeDeleteDialog">Отмена</v-btn>
          <v-btn color="error" @click="confirmDelete">Удалить</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      timeout="4000"
      location="bottom right"
    >
      {{ snackbar.message }}
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import ApplicantFormDialog from './ApplicantFormDialog.vue';
import { useApplicants } from '@/composables/useApplicants';
import type { ApplicantStatus } from '@/types/applicantTypes';

const {
  loading,
  items,
  page,
  perPage,
  total,
  pageCount,
  sortBy,
  sortDir,
  statusFilter,
  searchInput,
  isDialogOpen,
  isDeleteDialogOpen,
  edited,
  deleteTarget,
  snackbar,
  openCreateDialog,
  openEditDialog,
  closeDialog,
  openDeleteDialog,
  closeDeleteDialog,
  saveApplicant,
  confirmDelete,
  onSearchInputChange,
  onStatusFilterChange,
  onSortChange,
  onPageChange,
  onPerPageChange
} = useApplicants();

const headers = [
  { key: 'fullName', title: 'Имя' },
  { key: 'phone', title: 'Телефон', sortable: false },
  { key: 'status', title: 'Статус', sortable: false },
  { key: 'createdAt', title: 'Создан' },
  { key: 'actions', title: 'Действия', sortable: false }
] as const;

const statusItems = [
  { label: 'Все', value: 'all' },
  { label: 'Новый', value: 'new' },
  { label: 'В работе', value: 'in_work' },
  { label: 'Завершён', value: 'done' }
] as const;

const pageModel = computed({
  get: () => page.value,
  set: (val: number) => onPageChange(val)
});

function statusColor(status: ApplicantStatus) {
  if (status === 'new') return 'primary';
  if (status === 'in_work') return 'amber';
  return 'green';
}

function statusLabel(status: ApplicantStatus) {
  if (status === 'new') return 'Новый';
  if (status === 'in_work') return 'В работе';
  return 'Завершён';
}

function formatDate(iso: string) {
  const d = new Date(iso);
  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour12: false
  };
  const formatter = new Intl.DateTimeFormat('ru-RU', options);
  return formatter.format(d);
}
</script>

