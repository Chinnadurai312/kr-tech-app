import type { Routes } from '@angular/router';
import { adminOnly, signedIn } from '../core/session';
import { AdminLayout } from './admin-layout';
import { ContentEdit } from './content-edit';
import { ContentList } from './content-list';
import { confirmLeave } from './record-editor';
import { LoginPage } from './login';
import { SettingsPage } from './settings';
import { SubmissionDetail } from './submission-detail';
import { SubmissionList } from './submission-list';

export const adminRoutes: Routes = [
  { path: 'login', component: LoginPage, title: 'Sign in' },
  {
    path: '',
    component: AdminLayout,
    canActivate: [signedIn],
    title: 'KR Tech admin',
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'leads' },
      { path: 'leads', component: SubmissionList, canActivate: [adminOnly], data: { kind: 'leads' } },
      { path: 'leads/:id', component: SubmissionDetail, canActivate: [adminOnly], data: { kind: 'leads' } },
      { path: 'applications', component: SubmissionList, canActivate: [adminOnly], data: { kind: 'job-applications' } },
      { path: 'applications/:id', component: SubmissionDetail, canActivate: [adminOnly], data: { kind: 'job-applications' } },
      { path: 'settings', component: SettingsPage, canActivate: [adminOnly], canDeactivate: [confirmLeave] },
      { path: 'content/:resource', component: ContentList },
      { path: 'content/:resource/:id', component: ContentEdit, canDeactivate: [confirmLeave] },
      { path: '**', redirectTo: '' },
    ],
  },
];
