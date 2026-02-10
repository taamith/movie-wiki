import apiClient from '@/shared/api/axios';
import type {
  CreateReportRequest,
  CreateReviewRequest,
  MovieDetail,
  MovieListItem,
  MovieReview,
  MoviesPagedResult,
  MoviesSearchParams,
  PaginatedComments,
  PaginatedReviews,
  ReviewComment,
  ReviewVoteResult,
  UpdateReviewRequest,
} from '../types/movie.types';
import type { ReportReasonDto } from '@/features/admin/types/admin.types';

export const moviesApi = {
  getMovies: async (params: MoviesSearchParams): Promise<MoviesPagedResult> => {
    const res = await apiClient.get<MoviesPagedResult>('movies', { params });
    return res.data;
  },

  getMovieById: async (movieId: string): Promise<MovieDetail> => {
    const res = await apiClient.get<MovieDetail>(`movies/${movieId}`);
    return res.data;
  },

  getSimilarMovies: async (movieId: string): Promise<MovieListItem[]> => {
    const res = await apiClient.get<MovieListItem[]>(`movies/${movieId}/similar`);
    return res.data;
  },

  getMovieReviews: async (
    movieId: string,
    sort = 'newest',
    page = 1,
    pageSize = 10
  ): Promise<PaginatedReviews> => {
    const res = await apiClient.get<PaginatedReviews>(`movies/${movieId}/reviews`, {
      params: { sort, page, pageSize },
    });
    return res.data;
  },

  createReview: async (data: CreateReviewRequest): Promise<MovieReview> => {
    const res = await apiClient.post<MovieReview>('reviews', data);
    return res.data;
  },

  updateReview: async (data: UpdateReviewRequest): Promise<MovieReview> => {
    const res = await apiClient.put<MovieReview>(`reviews/${data.reviewId}`, data);
    return res.data;
  },

  deleteReview: async (reviewId: string): Promise<void> => {
    await apiClient.delete(`reviews/${reviewId}`);
  },

  voteReview: async (reviewId: string, value: number): Promise<ReviewVoteResult> => {
    const res = await apiClient.post<ReviewVoteResult>(`reviews/${reviewId}/vote`, { value });
    return res.data;
  },

  getReviewComments: async (reviewId: string, page = 1, pageSize = 20): Promise<PaginatedComments> => {
    const res = await apiClient.get<PaginatedComments>(`reviews/${reviewId}/comments`, {
      params: { page, pageSize },
    });
    return res.data;
  },

  createReviewComment: async (reviewId: string, body: string): Promise<ReviewComment> => {
    const res = await apiClient.post<ReviewComment>(`reviews/${reviewId}/comments`, { body });
    return res.data;
  },

  deleteReviewComment: async (commentId: string): Promise<void> => {
    await apiClient.delete(`reviews/comments/${commentId}`);
  },

  reportContent: async (data: CreateReportRequest): Promise<{ id: string }> => {
    const res = await apiClient.post<{ id: string }>('reviews/report', data);
    return res.data;
  },

  getReportReasons: async (): Promise<ReportReasonDto[]> => {
    const res = await apiClient.get<ReportReasonDto[]>('admin/report-reasons', {
      params: { includeInactive: false },
    });
    return res.data;
  },
};
