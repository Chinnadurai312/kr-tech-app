import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type {
  ApiErrorBody,
  CaseStudy,
  Faq,
  Industry,
  Job,
  LeadInput,
  Page,
  Post,
  PostCategory,
  Service,
  SiteBootstrap,
  Testimonial,
} from '../contracts';

type Query = Record<string, string | number | undefined>;

@Injectable({ providedIn: 'root' })
export class Api {
  private readonly http = inject(HttpClient);

  readonly site = () => this.http.get<SiteBootstrap>('/api/v1/site');
  readonly service = (slug: string) => this.item<Service>('services', slug);
  readonly industry = (slug: string) => this.item<Industry>('industries', slug);
  readonly caseStudies = (query: Query) => this.list<CaseStudy>('case-studies', query);
  readonly caseStudy = (slug: string) => this.item<CaseStudy>('case-studies', slug);
  readonly posts = (query: Query) => this.list<Post>('posts', query);
  readonly post = (slug: string) => this.item<Post>('posts', slug);
  readonly postCategories = () => this.list<PostCategory>('post-categories', { page_size: 50 });
  readonly testimonials = () => this.list<Testimonial>('testimonials', { page_size: 4 });
  readonly faqs = () => this.list<Faq>('faqs', { page_size: 20 });
  readonly jobs = () => this.list<Job>('jobs', { page_size: 100 });
  readonly job = (slug: string) => this.item<Job>('jobs', slug);

  sendLead(body: LeadInput & { website: string; turnstile_token: string | null }) {
    return this.http.post('/api/v1/leads', body);
  }
  sendApplication(body: FormData) {
    return this.http.post('/api/v1/job-applications', body);
  }

  private list<T>(resource: string, query: Query) {
    const params = Object.fromEntries(Object.entries(query).filter(([, v]) => v)) as Record<string, string>;
    return this.http.get<Page<T>>(`/api/v1/${resource}`, { params });
  }
  private item<T>(resource: string, slug: string) {
    return this.http.get<T>(`/api/v1/${resource}/${encodeURIComponent(slug)}`);
  }
}

/** Message and field errors from a failed request, safe to show to people. */
export function apiError(err: unknown): { message: string; fields: Record<string, string> } {
  const body = err instanceof HttpErrorResponse ? (err.error as ApiErrorBody | null) : null;
  return {
    message: body?.error?.message ?? 'We could not reach the server. Check your connection and try again.',
    fields: body?.error?.fields ?? {},
  };
}
