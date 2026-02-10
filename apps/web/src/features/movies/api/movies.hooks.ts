import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { moviesApi } from './movies.api';
import { movieKeys } from './movies.keys';
import type { MoviesSearchParams } from '../types/movie.types';

export function useMovies(params: MoviesSearchParams) {
  return useQuery({
    queryKey: movieKeys.list(params),
    queryFn: () => moviesApi.getMovies(params),
  });
}

export function useMovieDetail(movieId: string) {
  return useQuery({
    queryKey: movieKeys.detail(movieId),
    queryFn: () => moviesApi.getMovieById(movieId),
    enabled: !!movieId,
  });
}

export function useSimilarMovies(movieId: string) {
  return useQuery({
    queryKey: movieKeys.similar(movieId),
    queryFn: () => moviesApi.getSimilarMovies(movieId),
    enabled: !!movieId,
  });
}

export function useMovieReviews(movieId: string, sort = 'newest', page = 1) {
  return useQuery({
    queryKey: movieKeys.reviews(movieId, sort, page),
    queryFn: () => moviesApi.getMovieReviews(movieId, sort, page),
    enabled: !!movieId,
  });
}

export function useReviewComments(reviewId: string, page = 1, enabled = false) {
  return useQuery({
    queryKey: movieKeys.comments(reviewId, page),
    queryFn: () => moviesApi.getReviewComments(reviewId, page),
    enabled: enabled && !!reviewId,
  });
}

export function useReportReasons() {
  return useQuery({
    queryKey: movieKeys.reportReasons(),
    queryFn: moviesApi.getReportReasons,
  });
}

export function useCreateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: moviesApi.createReview,
    onSuccess: () => qc.invalidateQueries({ queryKey: movieKeys.all }),
  });
}

export function useUpdateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: moviesApi.updateReview,
    onSuccess: () => qc.invalidateQueries({ queryKey: movieKeys.all }),
  });
}

export function useDeleteReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: moviesApi.deleteReview,
    onSuccess: () => qc.invalidateQueries({ queryKey: movieKeys.all }),
  });
}

export function useVoteReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ reviewId, value }: { reviewId: string; value: number }) =>
      moviesApi.voteReview(reviewId, value),
    onSuccess: () => qc.invalidateQueries({ queryKey: movieKeys.all }),
  });
}

export function useCreateReviewComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ reviewId, body }: { reviewId: string; body: string }) =>
      moviesApi.createReviewComment(reviewId, body),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: movieKeys.comments(variables.reviewId, 1) });
      qc.invalidateQueries({ queryKey: movieKeys.all });
    },
  });
}

export function useDeleteReviewComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: moviesApi.deleteReviewComment,
    onSuccess: () => qc.invalidateQueries({ queryKey: movieKeys.all }),
  });
}

export function useReportContent() {
  return useMutation({
    mutationFn: moviesApi.reportContent,
  });
}
