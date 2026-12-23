import type { Routes } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { load } from './core/load';

export const routes: Routes = [
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.routes').then((m) => m.adminRoutes),
  },
  {
    path: '',
    loadComponent: () => import('./layout/public-layout').then((m) => m.PublicLayout),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./pages/home').then((m) => m.HomePage),
        resolve: {
          page: load((api) => forkJoin({ work: api.caseStudies({ page_size: 2 }), posts: api.posts({ page_size: 3 }) })),
        },
      },
      {
        path: 'startup-solutions',
        loadComponent: () => import('./pages/startup-solutions').then((m) => m.StartupSolutionsPage),
        resolve: {
          page: load((api) =>
            forkJoin({
              work: api.caseStudies({ page_size: 4 }),
              testimonials: api.testimonials(),
              faqs: api.faqs(),
              posts: api.posts({ page_size: 3 }),
            }),
          ),
        },
      },
      { path: 'services', loadComponent: () => import('./pages/services').then((m) => m.ServicesPage) },
      {
        path: 'services/:slug',
        loadComponent: () => import('./pages/topic').then((m) => m.TopicPage),
        data: { kind: 'services' },
        resolve: {
          page: load((api, r) =>
            forkJoin({ item: api.service(r.params['slug']), work: api.caseStudies({ service: r.params['slug'], page_size: 2 }) }),
          ),
        },
      },
      { path: 'industries', loadComponent: () => import('./pages/industries').then((m) => m.IndustriesPage) },
      {
        path: 'industries/:slug',
        loadComponent: () => import('./pages/topic').then((m) => m.TopicPage),
        data: { kind: 'industries' },
        resolve: {
          page: load((api, r) =>
            forkJoin({ item: api.industry(r.params['slug']), work: api.caseStudies({ industry: r.params['slug'], page_size: 2 }) }),
          ),
        },
      },
      {
        path: 'work',
        loadComponent: () => import('./pages/work').then((m) => m.WorkPage),
        runGuardsAndResolvers: 'paramsOrQueryParamsChange',
        resolve: {
          page: load((api, r) => {
            const { service, industry, page } = r.queryParams;
            return api.caseStudies({ service, industry, page, page_size: 12 });
          }),
        },
      },
      {
        path: 'work/:slug',
        loadComponent: () => import('./pages/work-detail').then((m) => m.WorkDetailPage),
        resolve: { page: load((api, r) => api.caseStudy(r.params['slug'])) },
      },
      { path: 'engagement-models', loadComponent: () => import('./pages/engagement').then((m) => m.EngagementPage) },
      { path: 'about', loadComponent: () => import('./pages/about').then((m) => m.AboutPage) },
      {
        path: 'blog',
        loadComponent: () => import('./pages/blog').then((m) => m.BlogPage),
        runGuardsAndResolvers: 'paramsOrQueryParamsChange',
        resolve: {
          page: load((api, r) => {
            const { category, page } = r.queryParams;
            return forkJoin({ posts: api.posts({ category, page, page_size: 9 }), categories: api.postCategories() });
          }),
        },
      },
      {
        path: 'blog/:slug',
        loadComponent: () => import('./pages/post').then((m) => m.PostPage),
        resolve: { page: load((api, r) => api.post(r.params['slug'])) },
      },
      {
        path: 'careers',
        loadComponent: () => import('./pages/careers').then((m) => m.CareersPage),
        resolve: { page: load((api) => api.jobs()) },
      },
      {
        path: 'careers/:slug',
        loadComponent: () => import('./pages/job').then((m) => m.JobPage),
        resolve: { page: load((api, r) => api.job(r.params['slug'])) },
      },
      { path: 'contact', loadComponent: () => import('./pages/contact').then((m) => m.ContactPage) },
      { path: 'privacy', loadComponent: () => import('./pages/legal').then((m) => m.LegalPage), data: { doc: 'privacy' } },
      { path: 'terms', loadComponent: () => import('./pages/legal').then((m) => m.LegalPage), data: { doc: 'terms' } },
      {
        path: '**',
        loadComponent: () => import('./pages/not-found').then((m) => m.Fallback),
        resolve: { state: () => of('missing') },
      },
    ],
  },
];
