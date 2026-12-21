import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { Page } from '../contracts';

export type Row = Record<string, unknown> & { id: string };
export interface Note { id: string; body: string; author_email: string | null; created_at: string }
const BASE = '/api/v1/admin';

@Injectable({ providedIn: 'root' })
export class AdminApi {
  private readonly http = inject(HttpClient);

  list = (resource: string, query: Record<string, string | number> = {}) =>
    firstValueFrom(this.http.get<Page<Row>>(`${BASE}/${resource}`, { params: query }));
  get = (resource: string, id: string) => firstValueFrom(this.http.get<Row>(`${BASE}/${resource}/${id}`));
  create = (resource: string, body: unknown) => firstValueFrom(this.http.post<Row>(`${BASE}/${resource}`, body));
  replace = (resource: string, id: string, body: unknown) => firstValueFrom(this.http.put<Row>(`${BASE}/${resource}/${id}`, body));
  setStatus = (resource: string, id: string, status: string) =>
    firstValueFrom(this.http.patch<Row>(`${BASE}/${resource}/${id}`, { status }));
  remove = (resource: string, id: string) => firstValueFrom(this.http.delete(`${BASE}/${resource}/${id}`));

  settings = () => firstValueFrom(this.http.get<Record<string, unknown>>(`${BASE}/settings`));
  saveSettings = (body: unknown) => firstValueFrom(this.http.put(`${BASE}/settings`, body));

  notes = (lead: string) => firstValueFrom(this.http.get<{ items: Note[] }>(`${BASE}/leads/${lead}/notes`));
  addNote = (lead: string, body: string) => firstValueFrom(this.http.post<Note>(`${BASE}/leads/${lead}/notes`, { body }));
  resume = (id: string) => firstValueFrom(this.http.get<{ name: string; url: string }>(`${BASE}/job-applications/${id}/resume`));

  upload(file: File) {
    const body = new FormData();
    body.set('file', file);
    return firstValueFrom(this.http.post<{ url: string }>(`${BASE}/media`, body));
  }
  async exportLeads() {
    const csv = await firstValueFrom(this.http.get(`${BASE}/leads/export`, { responseType: 'blob' }));
    const url = URL.createObjectURL(csv);
    download(url, 'leads.csv');
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export function download(url: string, name: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
}
