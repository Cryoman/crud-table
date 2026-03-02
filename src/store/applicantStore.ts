import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type {
  Applicant,
  ApplicantListParams,
  ApplicantListResponse,
  ApplicantStatus
} from '@/types/applicantTypes.ts';
import {
  fetchApplicants,
  createApplicant,
  updateApplicant,
  deleteApplicant,
  liveTick,
  type ApplicantCreatePayload,
  type ApplicantUpdatePayload
} from '@/api/applicantApi';

interface State {
  items: Applicant[];
  total: number;
  loading: boolean;
  error: string | null;
  params: ApplicantListParams;
}

export const useApplicantStore = defineStore('applicants', () => {
  const items = ref<Applicant[]>([]);
  const total = ref(0);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const params = ref<ApplicantListParams>({
    page: 1,
    perPage: 5,
    search: '',
    status: 'all',
    sortBy: 'createdAt',
    sortDir: 'desc'
  });

  const hasItems = computed(() => items.value.length > 0);
  const pageCount = computed(() =>
    params.value.perPage > 0 ? Math.ceil(total.value / params.value.perPage) : 1
  );

  async function load() {
    loading.value = true;
    error.value = null;
    try {
      const data: ApplicantListResponse = await fetchApplicants(params.value);
      items.value = data.items;
      total.value = data.total;
    } catch (e) {
      const err = e as Error;
      error.value = err.message || 'Failed to load applicants';
    } finally {
      loading.value = false;
    }
  }

  function setPage(page: number) {
    params.value.page = page;
  }

  function setPerPage(perPage: number) {
    params.value.perPage = perPage;
    params.value.page = 1;
  }

  function setSearch(search: string) {
    params.value.search = search;
    params.value.page = 1;
  }

  function setStatusFilter(status: ApplicantStatus | 'all') {
    params.value.status = status;
    params.value.page = 1;
  }

  function setSort(sortBy: 'fullName' | 'createdAt', sortDir: 'asc' | 'desc') {
    params.value.sortBy = sortBy;
    params.value.sortDir = sortDir;
  }

  async function create(data: ApplicantCreatePayload) {
    const created = await createApplicant(data);
    await load();
    return created;
  }

  async function update(id: number, data: ApplicantUpdatePayload) {
    const updated = await updateApplicant(id, data);
    await load();
    return updated;
  }

  async function remove(id: number) {
    await deleteApplicant(id);
    await load();
  }

  async function tickLive() {
    try {
      const changed = await liveTick();
      if (changed) {
        await load();
      }
    } catch {
      // ignore live errors
    }
  }

  function resetError() {
    error.value = null;
  }

  return {
    items,
    total,
    loading,
    error,
    params,
    hasItems,
    pageCount,
    load,
    setPage,
    setPerPage,
    setSearch,
    setStatusFilter,
    setSort,
    create,
    update,
    remove,
    tickLive,
    resetError
  };
});

