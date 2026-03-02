<template>
  <v-dialog v-model="modelValue" max-width="500">
    <v-card>
      <v-card-title>{{ isEdit ? 'Редактировать пользователя' : 'Создать нового пользователя' }}</v-card-title>
      <v-card-text>
        <v-form ref="formRef" v-model="isValid" @submit.prevent="onSubmit">
          <v-text-field
            v-model="local.fullName"
            label="Имя"
            :rules="[requiredRule]"
            variant="outlined"
            density="comfortable"
            class="mb-4"
          />
          <v-text-field
            v-model="local.phone"
            label="Телефон"
            :rules="[requiredRule, phoneRule]"
            variant="outlined"
            density="comfortable"
            class="mb-4"
            placeholder="+7 (999) 888-0000"
          />
          <v-select
            v-model="local.status"
            :items="statusOptions"
            item-title="label"
            item-value="value"
            label="Статус"
            :rules="[requiredRule]"
            variant="outlined"
            density="comfortable"
          />
        </v-form>
      </v-card-text>
      <v-card-actions class="justify-end">
        <v-btn variant="text" @click="$emit('cancel')">Отмена</v-btn>
        <v-btn color="primary" :disabled="!isValid" @click="onSubmit">
          {{ isEdit ? 'Сохранить' : 'Добавить' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import type { Applicant, ApplicantStatus } from '@/types/applicantTypes';

const props = defineProps<{
  modelValue: boolean;
  edited: Applicant | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'save', payload: { fullName: string; phone: string; status: ApplicantStatus }): void;
  (e: 'cancel'): void;
}>();

const modelValue = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
});

const isEdit = computed(() => !!props.edited);

const statusOptions = [
  { label: 'Новый', value: 'new' },
  { label: 'В работе', value: 'in_work' },
  { label: 'Завершён', value: 'done' }
] as const;

const local = reactive<{
  fullName: string;
  phone: string;
  status: ApplicantStatus;
}>({
  fullName: '',
  phone: '',
  status: 'new'
});

const formRef = ref();
const isValid = ref(false);

const requiredRule = (value: string) => !!value || 'Required';
const phoneRule = (value: string) =>
  /^(\+?\d{1,3}[- ()]*)?\d{3}[- ()]?\d{3}[- ]?\d{4}$/.test(value) || 'Invalid phone';

watch(
  () => props.edited,
  (edited) => {
    if (edited) {
      local.fullName = edited.fullName;
      local.phone = edited.phone;
      local.status = edited.status;
    } else {
      local.fullName = '';
      local.phone = '';
      local.status = 'new';
    }
  },
  { immediate: true }
);

async function onSubmit() {
  if (!formRef.value) return;
  const ok = await formRef.value.validate();
  if (!ok) return;
  emit('save', {
    fullName: local.fullName.trim(),
    phone: local.phone.trim(),
    status: local.status
  });
}
</script>

