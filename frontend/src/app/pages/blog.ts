import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Page, Post, PostCategory } from '../contracts';
import { dataOf, type Loaded } from '../core/load';
import { Seo } from '../core/seo';
import { PageIntro } from '../shared/page-intro';
import { Pager } from '../shared/pager';
import { PostList } from '../shared/sections';
import { Fallback } from './not-found';

@Component({
  imports: [PageIntro, PostList, Pager, RouterLink, Fallback],
  template: `
    @if (data(); as d) {
      <app-page-intro heading="Blog" text="Practical notes on planning, building and running software." />
      <div class="wrap section">
        <nav aria-label="Categories" class="mb-10 flex flex-wrap gap-3">
          <a routerLink="/blog" class="btn" [class]="category() ? 'btn-line' : 'btn-dark'" [attr.aria-current]="category() ? null : 'page'">All</a>
          @for (c of d.categories.items; track c.slug) {
            <a routerLink="/blog" [queryParams]="{ category: c.slug }" class="btn" [class]="category() === c.slug ? 'btn-dark' : 'btn-line'" [attr.aria-current]="category() === c.slug ? 'page' : null">{{ c.title }}</a>
          }
        </nav>
        <h2 class="sr-only">Articles</h2>
        @if (d.posts.items.length) {
          <app-post-list [items]="d.posts.items" />
          <app-pager [of]="d.posts" />
        } @else {
          <p class="lead">There are no articles here yet.</p>
        }
      </div>
    } @else {
      <app-fallback [state]="page().state" />
    }
  `,
})
export class BlogPage {
  readonly page = input.required<Loaded<{ posts: Page<Post>; categories: Page<PostCategory> }>>();
  readonly category = input<string>();
  protected readonly data = computed(() => dataOf(this.page()));
  constructor() {
    inject(Seo).set({
      title: 'Blog',
      description: 'Practical notes on planning, building and running software from KR Tech Solutions.',
      path: '/blog',
      crumbs: [{ name: 'Blog', path: '/blog' }],
    });
  }
}
