import type { MoviesSearchParams } from '../types/movie.types';

export const movieKeys = {
  all: ['movies'] as const,
  list: (params: MoviesSearchParams) => [...movieKeys.all, 'list', params] as const,
  detail: (id: string) => [...movieKeys.all, 'detail', id] as const,
  similar: (id: string) => [...movieKeys.all, 'similar', id] as const,
  reviews: (movieId: string, sort: string, page: number) =>
    [...movieKeys.all, 'reviews', movieId, { sort, page }] as const,
  comments: (reviewId: string, page: number) =>
    [...movieKeys.all, 'comments', reviewId, { page }] as const,
  reportReasons: () => [...movieKeys.all, 'report-reasons'] as const,
};
