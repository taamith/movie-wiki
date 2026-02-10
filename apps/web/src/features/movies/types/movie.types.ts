export interface MovieListItem {
  id: string;
  title: string;
  originalTitle: string | null;
  year: number | null;
  runtime: number | null;
  posterUrl: string | null;
  genres: string[];
  externalRating: number | null;
  averageUserRating: number | null;
  reviewCount: number;
}

export interface MoviesPagedResult {
  items: MovieListItem[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface MovieDetail {
  id: string;
  title: string;
  originalTitle: string | null;
  year: number | null;
  runtime: number | null;
  synopsis: string | null;
  posterUrl: string | null;
  backdropUrl: string | null;
  trailerUrl: string | null;
  genres: string[];
  languages: string[];
  countryCode: string | null;
  certificationCode: string | null;
  keywords: string[];
  cast: CastMember[];
  crew: CrewMember[];
  externalRating: number | null;
  averageUserRating: number | null;
  reviewCount: number;
}

export interface CastMember {
  name: string;
  character: string;
}

export interface CrewMember {
  name: string;
  job: string;
}

export interface MovieReview {
  id: string;
  movieId: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  body: string;
  containsSpoilers: boolean;
  helpfulCount: number;
  unhelpfulCount: number;
  commentsCount: number;
  userVoteValue: number | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface PaginatedReviews {
  items: MovieReview[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface ReviewComment {
  id: string;
  reviewId: string;
  userId: string;
  userName: string;
  body: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface PaginatedComments {
  items: ReviewComment[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface ReviewVoteResult {
  reviewId: string;
  userVoteValue: number | null;
  helpfulCount: number;
  unhelpfulCount: number;
}

export interface CreateReviewRequest {
  movieId: string;
  rating: number;
  title: string;
  body: string;
  containsSpoilers: boolean;
}

export interface UpdateReviewRequest {
  reviewId: string;
  rating: number;
  title: string;
  body: string;
  containsSpoilers: boolean;
}

export interface CreateReportRequest {
  targetType: number; // 0 = Review, 1 = Comment
  targetId: string;
  reasonCode: string;
  details?: string;
}

export interface MoviesSearchParams {
  q?: string;
  genre?: string;
  language?: string;
  country?: string;
  cert?: string;
  yearFrom?: number;
  yearTo?: number;
  sort?: string;
  page?: number;
  pageSize?: number;
}
