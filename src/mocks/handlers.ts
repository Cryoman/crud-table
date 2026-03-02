import { http, HttpResponse } from 'msw';

export type ApplicantStatus = 'new' | 'in_work' | 'done';

export interface Applicant {
  id: number;
  fullName: string;
  phone: string;
  status: ApplicantStatus;
  createdAt: string;
}

interface ListParams {
  page?: number;
  perPage?: number;
  search?: string;
  status?: ApplicantStatus | 'all';
  sortBy?: 'fullName' | 'createdAt';
  sortDir?: 'asc' | 'desc';
}

let applicants: Applicant[] = [];
let nextId = 1;

function seed() {
  if (applicants.length > 0) return;
  const now = Date.now();
  const names = [
    'Иван Иванов',
    'Пётр Петров',
    'Мария Сидорова',
    'Александр Кузнецов',
    'Екатерина Лебедева',
    'Дмитрий Николаев',
    'Ольга Петрова',
    'Андрей Соколов',
    'Ирина Васильева',
    'Сергей Козлов',
    'Татьяна Михайлова'
  ];
  const statuses: ApplicantStatus[] = ['new', 'in_work', 'done'];

  applicants = names.map((name, index) => ({
    id: nextId++,
    fullName: name,
    phone: '+7 (999) 888-00-0' + index,
    status: statuses[index % statuses.length],
    createdAt: new Date(now - index * 86400000).toISOString()
  }));
}

seed();

function applyListParams(list: Applicant[], params: ListParams) {
  const {
    page = 1,
    perPage = 5,
    search = '',
    status = 'all',
    sortBy = 'createdAt',
    sortDir = 'desc'
  } = params;

  let result = [...list];

  if (search) {
    const q = search.toLowerCase();
    result = result.filter((a) => a.fullName.toLowerCase().includes(q));
  }

  if (status !== 'all') {
    result = result.filter((a) => a.status === status);
  }

  result.sort((a, b) => {
    const mul = sortDir === 'asc' ? 1 : -1;
    if (sortBy === 'fullName') {
      return a.fullName.localeCompare(b.fullName) * mul;
    }
    return (a.createdAt.localeCompare(b.createdAt)) * mul;
  });

  const total = result.length;
  const start = (page - 1) * perPage;
  const paged = result.slice(start, start + perPage);

  return { items: paged, total };
}

export const handlers = [
  http.get('/api/applicants', ({ request }) => {
    const url = new URL(request.url);
    const params: ListParams = {
      page: Number(url.searchParams.get('page') || '1'),
      perPage: Number(url.searchParams.get('perPage') || '5'),
      search: url.searchParams.get('search') || undefined,
      status: (url.searchParams.get('status') as ListParams['status']) || 'all',
      sortBy: (url.searchParams.get('sortBy') as ListParams['sortBy']) || 'createdAt',
      sortDir: (url.searchParams.get('sortDir') as ListParams['sortDir']) || 'desc'
    };

    const { items, total } = applyListParams(applicants, params);

    return HttpResponse.json(
      {
        items,
        total,
        page: params.page,
        perPage: params.perPage
      },
      { status: 200 }
    );
  }),

  http.post('/api/applicants', async ({ request }) => {
    const body = (await request.json()) as Omit<Applicant, 'id' | 'createdAt'>;

    if (!body.fullName) {
      return HttpResponse.json({ message: 'Имя обязательно!' }, { status: 400 });
    }

    const now = new Date().toISOString();
    const created: Applicant = {
      id: nextId++,
      createdAt: now,
      ...body
    };
    applicants.unshift(created);

    return HttpResponse.json(created, { status: 201 });
  }),

  http.put('/api/applicants/:id', async ({ params, request }) => {
    const id = Number(params.id);
    const index = applicants.findIndex((a) => a.id === id);
    if (index === -1) {
      return HttpResponse.json({ message: 'Пользователь не найден' }, { status: 404 });
    }

    const body = (await request.json()) as Partial<Omit<Applicant, 'id' | 'createdAt'>>;
    applicants[index] = { ...applicants[index], ...body };

    return HttpResponse.json(applicants[index], { status: 200 });
  }),

  http.delete('/api/applicants/:id', ({ params }) => {
    const id = Number(params.id);
    const index = applicants.findIndex((a) => a.id === id);
    if (index === -1) {
      return HttpResponse.json({ message: 'Пользователь не найден' }, { status: 404 });
    }

    applicants.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  http.post('/api/applicants/live-tick', async () => {
    const now = new Date().toISOString();
    if (applicants.length === 0 || Math.random() < 0.4) {
      const id = nextId++;
      const created: Applicant = {
        id,
        fullName: `Новый пользователь ${id}`,
        phone: `+7 (999) 888-11-11`,
        status: 'new',
        createdAt: now
      };
      applicants.unshift(created);
      return HttpResponse.json({ type: 'created', applicant: created }, { status: 200 });
    }

    const target = applicants[Math.floor(Math.random() * applicants.length)];
    const newStatus: ApplicantStatus =
      target.status === 'new' ? 'in_work' : target.status === 'in_work' ? 'done' : 'done';
    target.status = newStatus;

    return HttpResponse.json({ type: 'updated', applicant: target }, { status: 200 });
  })
];

