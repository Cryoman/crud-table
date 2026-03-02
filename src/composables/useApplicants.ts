import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useApplicantStore } from '@/store/applicantStore';
import type { Applicant, ApplicantStatus } from '@/types/applicantTypes';

const SEARCH_DEBOUNCE_MS = 400;
const LIVE_TICK_MS = 8000;

export function useApplicants() {
  const store = useApplicantStore();

  const searchInput = ref(store.params.search);
  const isDialogOpen = ref(false);
  const isDeleteDialogOpen = ref(false);
  const edited = ref<Applicant | null>(null);
  const deleteTarget = ref<Applicant | null>(null);

  const snackbar = ref<{
    show: boolean;
    message: string;
    color: 'success' | 'error' | 'info';
  }>({
    show: false,
    message: '',
    color: 'info'
  });

  let searchTimeout: number | undefined;
  let liveInterval: number | undefined;

  function openCreateDialog() {
    edited.value = null;
    isDialogOpen.value = true;
  }

  function openEditDialog(applicant: Applicant) {
    edited.value = { ...applicant };
    isDialogOpen.value = true;
  }

  function closeDialog() {
    isDialogOpen.value = false;
  }

  function openDeleteDialog(applicant: Applicant) {
    deleteTarget.value = applicant;
    isDeleteDialogOpen.value = true;
  }

  function closeDeleteDialog() {
    isDeleteDialogOpen.value = false;
  }

  function showSnackbar(message: string, color: 'success' | 'error' | 'info' = 'info') {
    snackbar.value = { show: true, message, color };
  }

  function hideSnackbar() {
    snackbar.value.show = false;
  }

  async function saveApplicant(payload: {
    fullName: string;
    phone: string;
    status: ApplicantStatus;
  }) {
    try {
      if (edited.value) {
        await store.update(edited.value.id, payload);
        showSnackbar('Applicant updated', 'success');
      } else {
        await store.create(payload);
        showSnackbar('Applicant created', 'success');
      }
      isDialogOpen.value = false;
    } catch (e) {
      const err = e as Error;
      showSnackbar(err.message || 'Failed to save applicant', 'error');
    }
  }

  async function confirmDelete() {
    if (!deleteTarget.value) return;
    try {
      await store.remove(deleteTarget.value.id);
      showSnackbar('Applicant deleted', 'success');
    } catch (e) {
      const err = e as Error;
      showSnackbar(err.message || 'Failed to delete applicant', 'error');
    } finally {
      isDeleteDialogOpen.value = false;
    }
  }

  function onSearchInputChange(value: string) {
    searchInput.value = value;
    if (searchTimeout) {
      window.clearTimeout(searchTimeout);
    }
    searchTimeout = window.setTimeout(() => {
      store.setSearch(value);
      store.load();
    }, SEARCH_DEBOUNCE_MS);
  }

  function onStatusFilterChange(value: ApplicantStatus | 'all') {
    store.setStatusFilter(value);
    store.load();
  }

  function onSortChange(sortBy: 'fullName' | 'createdAt') {
    const currentDir = store.params.sortDir;
    const nextDir = store.params.sortBy === sortBy && currentDir === 'asc' ? 'desc' : 'asc';
    store.setSort(sortBy, nextDir);
    store.load();
  }

  function onPageChange(page: number) {
    store.setPage(page);
    store.load();
  }

  function onPerPageChange(perPage: number) {
    store.setPerPage(perPage);
    store.load();
  }

  onMounted(() => {
    store.load();
    liveInterval = window.setInterval(() => {
      store.tickLive();
    }, LIVE_TICK_MS);
  });

  onUnmounted(() => {
    if (liveInterval) {
      window.clearInterval(liveInterval);
    }
    if (searchTimeout) {
      window.clearTimeout(searchTimeout);
    }
  });

  watch(
    () => store.error,
    (err) => {
      if (err) {
        showSnackbar(err, 'error');
        store.resetError();
      }
    }
  );

  const loading = computed(() => store.loading);
  const items = computed(() => store.items);
  const page = computed(() => store.params.page);
  const perPage = computed(() => store.params.perPage);
  const total = computed(() => store.total);
  const pageCount = computed(() => store.pageCount);
  const sortBy = computed(() => store.params.sortBy);
  const sortDir = computed(() => store.params.sortDir);
  const statusFilter = computed(() => store.params.status);

  return {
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
    onPerPageChange,
    showSnackbar,
    hideSnackbar
  };
}

