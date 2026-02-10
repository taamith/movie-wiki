import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import * as Mui from '@/shared/ui/mui';
import * as Icons from '@/shared/ui/icons';
import {
  useMovieDetail,
  useSimilarMovies,
  useMovieReviews,
  useCreateReview,
  useUpdateReview,
  useDeleteReview,
  useVoteReview,
  useReviewComments,
  useCreateReviewComment,
  useDeleteReviewComment,
  useReportContent,
  useReportReasons,
} from '../api/movies.hooks';
import { useAuth } from '@/shared/hooks/useAuth';
import { useSnackbar } from '@/shared/components/SnackbarProvider';
import { getErrorMessage } from '@/shared/api/error-parser';
import type { MovieReview } from '../types/movie.types';

export function MovieDetailPage() {
  const { movieId } = useParams<{ movieId: string }>();
  const navigate = useNavigate();
  const { data: movie, isLoading } = useMovieDetail(movieId!);
  const [tab, setTab] = useState(0);

  if (isLoading) {
    return (
      <Mui.Box display="flex" justifyContent="center" py={10}>
        <Mui.CircularProgress />
      </Mui.Box>
    );
  }

  if (!movie) {
    return (
      <Mui.Box textAlign="center" py={10}>
        <Mui.Typography variant="h5" color="text.secondary">Movie not found</Mui.Typography>
        <Mui.Button startIcon={<Icons.ArrowBackIcon />} onClick={() => navigate('/')} sx={{ mt: 2 }}>
          Back to Movies
        </Mui.Button>
      </Mui.Box>
    );
  }

  return (
    <Mui.Box>
      <Mui.Button startIcon={<Icons.ArrowBackIcon />} onClick={() => navigate('/')} sx={{ mb: 2 }}>
        Back
      </Mui.Button>

      {/* Hero section */}
      <Mui.Paper sx={{ p: 3, mb: 3, bgcolor: 'background.paper' }}>
        <Mui.Grid container spacing={3}>
          <Mui.Grid size={{ xs: 12, sm: 4, md: 3 }}>
            <Mui.Box
              component="img"
              src={movie.posterUrl ?? 'https://placehold.co/300x450?text=No+Poster'}
              alt={movie.title}
              sx={{ width: '100%', borderRadius: 2 }}
            />
          </Mui.Grid>
          <Mui.Grid size={{ xs: 12, sm: 8, md: 9 }}>
            <Mui.Typography variant="h4" gutterBottom>
              {movie.title}
              {movie.originalTitle && movie.originalTitle !== movie.title && (
                <Mui.Typography component="span" variant="h6" color="text.secondary" ml={1}>
                  ({movie.originalTitle})
                </Mui.Typography>
              )}
            </Mui.Typography>

            <Mui.Box display="flex" gap={2} alignItems="center" flexWrap="wrap" mb={2}>
              {movie.year && (
                <Mui.Box display="flex" alignItems="center" gap={0.5}>
                  <Icons.CalendarTodayIcon fontSize="small" color="action" />
                  <Mui.Typography variant="body2">{movie.year}</Mui.Typography>
                </Mui.Box>
              )}
              {movie.runtime && (
                <Mui.Box display="flex" alignItems="center" gap={0.5}>
                  <Icons.AccessTimeIcon fontSize="small" color="action" />
                  <Mui.Typography variant="body2">{movie.runtime} min</Mui.Typography>
                </Mui.Box>
              )}
              {movie.certificationCode && (
                <Mui.Chip label={movie.certificationCode} size="small" variant="outlined" />
              )}
              {movie.countryCode && (
                <Mui.Chip label={movie.countryCode} size="small" variant="outlined" />
              )}
            </Mui.Box>

            {/* Ratings */}
            <Mui.Box display="flex" gap={3} mb={2}>
              {movie.externalRating != null && (
                <Mui.Box display="flex" alignItems="center" gap={0.5}>
                  <Icons.StarIcon sx={{ color: 'secondary.main' }} />
                  <Mui.Typography variant="h6" fontWeight={700}>
                    {movie.externalRating.toFixed(1)}
                  </Mui.Typography>
                  <Mui.Typography variant="caption" color="text.secondary">External</Mui.Typography>
                </Mui.Box>
              )}
              {movie.averageUserRating != null && (
                <Mui.Box display="flex" alignItems="center" gap={0.5}>
                  <Icons.StarIcon sx={{ color: 'primary.main' }} />
                  <Mui.Typography variant="h6" fontWeight={700}>
                    {movie.averageUserRating.toFixed(1)}
                  </Mui.Typography>
                  <Mui.Typography variant="caption" color="text.secondary">
                    ({movie.reviewCount} reviews)
                  </Mui.Typography>
                </Mui.Box>
              )}
            </Mui.Box>

            {/* Genres */}
            <Mui.Box display="flex" gap={0.5} flexWrap="wrap" mb={2}>
              {movie.genres.map((g) => (
                <Mui.Chip key={g} label={g} size="small" color="primary" variant="outlined" />
              ))}
            </Mui.Box>

            {/* Synopsis */}
            {movie.synopsis && (
              <Mui.Typography variant="body1" color="text.secondary" mb={2}>
                {movie.synopsis}
              </Mui.Typography>
            )}

            {/* Languages */}
            {movie.languages.length > 0 && (
              <Mui.Typography variant="body2" color="text.secondary" mb={1}>
                Languages: {movie.languages.join(', ')}
              </Mui.Typography>
            )}

            {/* Trailer */}
            {movie.trailerUrl && (
              <Mui.Button
                variant="outlined"
                startIcon={<Icons.PlayArrowIcon />}
                href={movie.trailerUrl}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ mt: 1 }}
              >
                Watch Trailer
              </Mui.Button>
            )}

            {/* Keywords */}
            {movie.keywords.length > 0 && (
              <Mui.Box mt={2} display="flex" gap={0.5} flexWrap="wrap">
                {movie.keywords.map((k) => (
                  <Mui.Chip key={k} label={k} size="small" sx={{ fontSize: 11 }} />
                ))}
              </Mui.Box>
            )}
          </Mui.Grid>
        </Mui.Grid>
      </Mui.Paper>

      {/* Tabs: Cast & Crew | Reviews | Similar */}
      <Mui.Tabs value={tab} onChange={(_, v: number) => setTab(v)} sx={{ mb: 2 }}>
        <Mui.Tab label="Cast & Crew" />
        <Mui.Tab label={`Reviews (${movie.reviewCount})`} />
        <Mui.Tab label="Similar Movies" />
      </Mui.Tabs>

      {tab === 0 && <CastCrewTab cast={movie.cast} crew={movie.crew} />}
      {tab === 1 && <ReviewsTab movieId={movie.id} />}
      {tab === 2 && <SimilarTab movieId={movie.id} />}
    </Mui.Box>
  );
}

// ── Cast & Crew ──
function CastCrewTab({
  cast,
  crew,
}: {
  cast: { name: string; character: string }[];
  crew: { name: string; job: string }[];
}) {
  return (
    <Mui.Box>
      {cast.length > 0 && (
        <>
          <Mui.Typography variant="h6" mb={1}>Top Billed Cast</Mui.Typography>
          <Mui.Grid container spacing={2} mb={3}>
            {cast.map((c, i) => (
              <Mui.Grid key={i} size={{ xs: 6, sm: 4, md: 3 }}>
                <Mui.Paper sx={{ p: 2 }}>
                  <Mui.Typography fontWeight={600}>{c.name}</Mui.Typography>
                  <Mui.Typography variant="body2" color="text.secondary">{c.character}</Mui.Typography>
                </Mui.Paper>
              </Mui.Grid>
            ))}
          </Mui.Grid>
        </>
      )}
      {crew.length > 0 && (
        <>
          <Mui.Typography variant="h6" mb={1}>Crew</Mui.Typography>
          <Mui.Grid container spacing={2}>
            {crew.map((c, i) => (
              <Mui.Grid key={i} size={{ xs: 6, sm: 4, md: 3 }}>
                <Mui.Paper sx={{ p: 2 }}>
                  <Mui.Typography fontWeight={600}>{c.name}</Mui.Typography>
                  <Mui.Typography variant="body2" color="text.secondary">{c.job}</Mui.Typography>
                </Mui.Paper>
              </Mui.Grid>
            ))}
          </Mui.Grid>
        </>
      )}
      {cast.length === 0 && crew.length === 0 && (
        <Mui.Typography color="text.secondary">No cast or crew information available.</Mui.Typography>
      )}
    </Mui.Box>
  );
}

// ── Reviews ──
function ReviewsTab({ movieId }: { movieId: string }) {
  const { user } = useAuth();
  const { showSnackbar } = useSnackbar();
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useMovieReviews(movieId, sort, page);
  const [revealedSpoilers, setRevealedSpoilers] = useState<Set<string>>(new Set());
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<MovieReview | null>(null);
  const [reportTarget, setReportTarget] = useState<{ type: number; id: string } | null>(null);

  const createReview = useCreateReview();
  const updateReview = useUpdateReview();
  const deleteReview = useDeleteReview();
  const voteMutation = useVoteReview();

  const spoilerSafe = user?.spoilerSafeMode ?? true;
  const isAuthenticated = !!user;

  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm('Delete this review?')) return;
    try {
      await deleteReview.mutateAsync(reviewId);
      showSnackbar('Review deleted', 'success');
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  const handleVote = async (reviewId: string, value: number) => {
    try {
      await voteMutation.mutateAsync({ reviewId, value });
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  return (
    <Mui.Box>
      <Mui.Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Mui.Typography variant="h6">Reviews</Mui.Typography>
        <Mui.Box display="flex" gap={1}>
          <Mui.FormControl size="small" sx={{ minWidth: 140 }}>
            <Mui.InputLabel>Sort</Mui.InputLabel>
            <Mui.Select label="Sort" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
              <Mui.MenuItem value="newest">Newest</Mui.MenuItem>
              <Mui.MenuItem value="helpful">Most Helpful</Mui.MenuItem>
              <Mui.MenuItem value="rating_high">Highest Rating</Mui.MenuItem>
              <Mui.MenuItem value="rating_low">Lowest Rating</Mui.MenuItem>
            </Mui.Select>
          </Mui.FormControl>
          {isAuthenticated && (
            <Mui.Button
              variant="contained"
              startIcon={<Icons.RateReviewIcon />}
              onClick={() => { setEditingReview(null); setReviewDialogOpen(true); }}
            >
              Write Review
            </Mui.Button>
          )}
        </Mui.Box>
      </Mui.Box>

      {isLoading ? (
        <Mui.Box display="flex" justifyContent="center" py={4}>
          <Mui.CircularProgress size={24} />
        </Mui.Box>
      ) : !data?.items.length ? (
        <Mui.Typography color="text.secondary">No reviews yet. Be the first to review!</Mui.Typography>
      ) : (
        <>
          {data.items.map((review) => {
            const isSpoilerHidden = spoilerSafe && review.containsSpoilers && !revealedSpoilers.has(review.id);
            const isOwn = user?.id === review.userId;
            return (
              <Mui.Paper key={review.id} sx={{ p: 2, mb: 2 }}>
                <Mui.Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Mui.Box display="flex" alignItems="center" gap={1}>
                    <Mui.Typography fontWeight={600}>{review.userName}</Mui.Typography>
                    <Mui.Box display="flex" alignItems="center" gap={0.3}>
                      <Icons.StarIcon sx={{ fontSize: 16, color: 'secondary.main' }} />
                      <Mui.Typography variant="body2" fontWeight={600}>{review.rating}/10</Mui.Typography>
                    </Mui.Box>
                    {review.containsSpoilers && (
                      <Mui.Chip label="Spoiler" size="small" color="warning" />
                    )}
                  </Mui.Box>
                  <Mui.Box display="flex" alignItems="center" gap={0.5}>
                    <Mui.Typography variant="caption" color="text.secondary">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </Mui.Typography>
                    {isOwn && (
                      <>
                        <Mui.IconButton size="small" onClick={() => { setEditingReview(review); setReviewDialogOpen(true); }}>
                          <Icons.EditIcon fontSize="small" />
                        </Mui.IconButton>
                        <Mui.IconButton size="small" color="error" onClick={() => handleDeleteReview(review.id)}>
                          <Icons.DeleteIcon fontSize="small" />
                        </Mui.IconButton>
                      </>
                    )}
                    {isAuthenticated && !isOwn && (
                      <Mui.Tooltip title="Report">
                        <Mui.IconButton size="small" onClick={() => setReportTarget({ type: 0, id: review.id })}>
                          <Icons.FlagIcon fontSize="small" />
                        </Mui.IconButton>
                      </Mui.Tooltip>
                    )}
                  </Mui.Box>
                </Mui.Box>
                <Mui.Typography variant="subtitle1" fontWeight={600} mb={0.5}>
                  {review.title}
                </Mui.Typography>
                {isSpoilerHidden ? (
                  <Mui.Box
                    sx={{
                      bgcolor: 'action.hover',
                      borderRadius: 1,
                      p: 2,
                      textAlign: 'center',
                      cursor: 'pointer',
                    }}
                    onClick={() => setRevealedSpoilers((s) => new Set(s).add(review.id))}
                  >
                    <Icons.VisibilityOffIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    <Mui.Typography component="span" color="text.secondary">
                      This review contains spoilers. Click to reveal.
                    </Mui.Typography>
                  </Mui.Box>
                ) : (
                  <Mui.Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-line' }}>
                    {review.body}
                  </Mui.Typography>
                )}
                <Mui.Divider sx={{ mt: 1.5, mb: 1 }} />

                {/* Vote buttons + comment toggle */}
                <Mui.Box display="flex" alignItems="center" gap={1}>
                  {isAuthenticated && !isOwn ? (
                    <>
                      <Mui.IconButton size="small" onClick={() => handleVote(review.id, 1)}>
                        {review.userVoteValue === 1 ? <Icons.ThumbUpIcon fontSize="small" color="primary" /> : <Icons.ThumbUpOutlinedIcon fontSize="small" />}
                      </Mui.IconButton>
                      <Mui.Typography variant="caption">{review.helpfulCount}</Mui.Typography>
                      <Mui.IconButton size="small" onClick={() => handleVote(review.id, -1)}>
                        {review.userVoteValue === -1 ? <Icons.ThumbDownIcon fontSize="small" color="error" /> : <Icons.ThumbDownOutlinedIcon fontSize="small" />}
                      </Mui.IconButton>
                      <Mui.Typography variant="caption">{review.unhelpfulCount}</Mui.Typography>
                    </>
                  ) : (
                    <Mui.Typography variant="caption" color="text.secondary">
                      {review.helpfulCount} helpful / {review.unhelpfulCount} unhelpful
                    </Mui.Typography>
                  )}
                  <Mui.Box flexGrow={1} />
                  <CommentsSection
                    reviewId={review.id}
                    commentsCount={review.commentsCount}
                    isAuthenticated={isAuthenticated}
                    currentUserId={user?.id}
                    onReport={(commentId) => setReportTarget({ type: 1, id: commentId })}
                  />
                </Mui.Box>
              </Mui.Paper>
            );
          })}

          {/* Pagination */}
          {data.totalPages > 1 && (
            <Mui.Box display="flex" justifyContent="center" gap={1} mt={2}>
              <Mui.Button size="small" disabled={!data.hasPrevious} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Mui.Button>
              <Mui.Typography variant="body2" sx={{ lineHeight: '30px' }}>
                Page {data.page} of {data.totalPages}
              </Mui.Typography>
              <Mui.Button size="small" disabled={!data.hasNext} onClick={() => setPage((p) => p + 1)}>
                Next
              </Mui.Button>
            </Mui.Box>
          )}
        </>
      )}

      {/* Write/Edit Review Dialog */}
      <WriteReviewDialog
        open={reviewDialogOpen}
        onClose={() => { setReviewDialogOpen(false); setEditingReview(null); }}
        movieId={movieId}
        editingReview={editingReview}
        createMutation={createReview}
        updateMutation={updateReview}
      />

      {/* Report Dialog */}
      <ReportDialog
        target={reportTarget}
        onClose={() => setReportTarget(null)}
      />
    </Mui.Box>
  );
}

// ── Write/Edit Review Dialog ──
function WriteReviewDialog({
  open,
  onClose,
  movieId,
  editingReview,
  createMutation,
  updateMutation,
}: {
  open: boolean;
  onClose: () => void;
  movieId: string;
  editingReview: MovieReview | null;
  createMutation: ReturnType<typeof useCreateReview>;
  updateMutation: ReturnType<typeof useUpdateReview>;
}) {
  const { showSnackbar } = useSnackbar();
  const [rating, setRating] = useState(7);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [containsSpoilers, setContainsSpoilers] = useState(false);

  const isEdit = !!editingReview;

  // Sync form when dialog opens
  const handleEnter = () => {
    if (editingReview) {
      setRating(editingReview.rating);
      setTitle(editingReview.title);
      setBody(editingReview.body);
      setContainsSpoilers(editingReview.containsSpoilers);
    } else {
      setRating(7);
      setTitle('');
      setBody('');
      setContainsSpoilers(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({
          reviewId: editingReview.id,
          rating,
          title,
          body,
          containsSpoilers,
        });
        showSnackbar('Review updated', 'success');
      } else {
        await createMutation.mutateAsync({
          movieId,
          rating,
          title,
          body,
          containsSpoilers,
        });
        showSnackbar('Review submitted', 'success');
      }
      onClose();
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  const saving = createMutation.isPending || updateMutation.isPending;

  return (
    <Mui.Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      TransitionProps={{ onEnter: handleEnter }}
    >
      <form onSubmit={handleSubmit}>
        <Mui.DialogTitle>{isEdit ? 'Edit Review' : 'Write a Review'}</Mui.DialogTitle>
        <Mui.DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
          <Mui.Box>
            <Mui.Typography variant="body2" gutterBottom>Rating: {rating}/10</Mui.Typography>
            <Mui.Slider
              value={rating}
              onChange={(_, v) => setRating(v as number)}
              min={1}
              max={10}
              step={1}
              marks
              valueLabelDisplay="auto"
            />
          </Mui.Box>
          <Mui.TextField
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            fullWidth
            size="small"
            inputProps={{ maxLength: 300 }}
          />
          <Mui.TextField
            label="Review"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
            fullWidth
            multiline
            minRows={4}
            maxRows={10}
            inputProps={{ maxLength: 10000 }}
          />
          <Mui.FormControlLabel
            control={
              <Mui.Checkbox
                checked={containsSpoilers}
                onChange={(e) => setContainsSpoilers(e.target.checked)}
              />
            }
            label="Contains spoilers"
          />
        </Mui.DialogContent>
        <Mui.DialogActions>
          <Mui.Button onClick={onClose}>Cancel</Mui.Button>
          <Mui.Button type="submit" variant="contained" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Update' : 'Submit'}
          </Mui.Button>
        </Mui.DialogActions>
      </form>
    </Mui.Dialog>
  );
}

// ── Comments Section ──
function CommentsSection({
  reviewId,
  commentsCount,
  isAuthenticated,
  currentUserId,
  onReport,
}: {
  reviewId: string;
  commentsCount: number;
  isAuthenticated: boolean;
  currentUserId?: string;
  onReport: (commentId: string) => void;
}) {
  const { showSnackbar } = useSnackbar();
  const [expanded, setExpanded] = useState(false);
  const [commentPage, setCommentPage] = useState(1);
  const [newComment, setNewComment] = useState('');
  const { data: commentsData, isLoading } = useReviewComments(reviewId, commentPage, expanded);
  const createComment = useCreateReviewComment();
  const deleteComment = useDeleteReviewComment();

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      await createComment.mutateAsync({ reviewId, body: newComment });
      setNewComment('');
      showSnackbar('Comment added', 'success');
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await deleteComment.mutateAsync(commentId);
      showSnackbar('Comment deleted', 'success');
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  return (
    <Mui.Box>
      <Mui.Button
        size="small"
        startIcon={expanded ? <Icons.ExpandLessIcon /> : <Icons.ExpandMoreIcon />}
        onClick={() => setExpanded(!expanded)}
      >
        Comments ({commentsCount})
      </Mui.Button>
      <Mui.Collapse in={expanded}>
        <Mui.Box sx={{ mt: 1, pl: 2, borderLeft: '2px solid', borderColor: 'divider' }}>
          {isLoading ? (
            <Mui.CircularProgress size={20} />
          ) : (
            <>
              {commentsData?.items.map((comment) => (
                <Mui.Box key={comment.id} sx={{ mb: 1.5 }}>
                  <Mui.Box display="flex" alignItems="center" gap={1}>
                    <Mui.Typography variant="body2" fontWeight={600}>{comment.userName}</Mui.Typography>
                    <Mui.Typography variant="caption" color="text.secondary">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </Mui.Typography>
                    {currentUserId === comment.userId && (
                      <Mui.IconButton size="small" onClick={() => handleDeleteComment(comment.id)}>
                        <Icons.DeleteIcon sx={{ fontSize: 14 }} />
                      </Mui.IconButton>
                    )}
                    {isAuthenticated && currentUserId !== comment.userId && (
                      <Mui.IconButton size="small" onClick={() => onReport(comment.id)}>
                        <Icons.FlagIcon sx={{ fontSize: 14 }} />
                      </Mui.IconButton>
                    )}
                  </Mui.Box>
                  <Mui.Typography variant="body2" color="text.secondary">{comment.body}</Mui.Typography>
                </Mui.Box>
              ))}

              {commentsData && commentsData.totalPages > 1 && (
                <Mui.Box display="flex" gap={1} mb={1}>
                  <Mui.Button size="small" disabled={!commentsData.hasPrevious} onClick={() => setCommentPage((p) => p - 1)}>Prev</Mui.Button>
                  <Mui.Typography variant="caption" sx={{ lineHeight: '30px' }}>
                    {commentsData.page}/{commentsData.totalPages}
                  </Mui.Typography>
                  <Mui.Button size="small" disabled={!commentsData.hasNext} onClick={() => setCommentPage((p) => p + 1)}>Next</Mui.Button>
                </Mui.Box>
              )}

              {isAuthenticated && (
                <Mui.Box display="flex" gap={1} mt={1}>
                  <Mui.TextField
                    size="small"
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    fullWidth
                    inputProps={{ maxLength: 2000 }}
                  />
                  <Mui.IconButton
                    color="primary"
                    onClick={handleAddComment}
                    disabled={createComment.isPending || !newComment.trim()}
                  >
                    <Icons.SendIcon />
                  </Mui.IconButton>
                </Mui.Box>
              )}
            </>
          )}
        </Mui.Box>
      </Mui.Collapse>
    </Mui.Box>
  );
}

// ── Report Dialog ──
function ReportDialog({
  target,
  onClose,
}: {
  target: { type: number; id: string } | null;
  onClose: () => void;
}) {
  const { showSnackbar } = useSnackbar();
  const { data: reasons } = useReportReasons();
  const reportMutation = useReportContent();
  const [reasonCode, setReasonCode] = useState('');
  const [details, setDetails] = useState('');

  const open = !!target;

  const handleClose = () => {
    setReasonCode('');
    setDetails('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!target) return;
    try {
      await reportMutation.mutateAsync({
        targetType: target.type,
        targetId: target.id,
        reasonCode,
        details: details || undefined,
      });
      showSnackbar('Report submitted', 'success');
      handleClose();
    } catch (err) {
      showSnackbar(getErrorMessage(err), 'error');
    }
  };

  return (
    <Mui.Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <Mui.DialogTitle>Report {target?.type === 0 ? 'Review' : 'Comment'}</Mui.DialogTitle>
        <Mui.DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
          <Mui.TextField
            label="Reason"
            select
            required
            value={reasonCode}
            onChange={(e) => setReasonCode(e.target.value)}
            size="small"
            fullWidth
          >
            {reasons?.filter((r) => r.isActive).map((r) => (
              <Mui.MenuItem key={r.reasonCode} value={r.reasonCode}>{r.displayText}</Mui.MenuItem>
            ))}
          </Mui.TextField>
          <Mui.TextField
            label="Additional details (optional)"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            multiline
            minRows={2}
            maxRows={4}
            size="small"
            fullWidth
            inputProps={{ maxLength: 1000 }}
          />
        </Mui.DialogContent>
        <Mui.DialogActions>
          <Mui.Button onClick={handleClose}>Cancel</Mui.Button>
          <Mui.Button type="submit" variant="contained" color="error" disabled={reportMutation.isPending}>
            {reportMutation.isPending ? 'Submitting...' : 'Submit Report'}
          </Mui.Button>
        </Mui.DialogActions>
      </form>
    </Mui.Dialog>
  );
}

// ── Similar Movies ──
function SimilarTab({ movieId }: { movieId: string }) {
  const navigate = useNavigate();
  const { data, isLoading } = useSimilarMovies(movieId);

  if (isLoading) {
    return (
      <Mui.Box display="flex" justifyContent="center" py={4}>
        <Mui.CircularProgress size={24} />
      </Mui.Box>
    );
  }

  if (!data?.length) {
    return <Mui.Typography color="text.secondary">No similar movies found.</Mui.Typography>;
  }

  return (
    <Mui.Grid container spacing={2}>
      {data.map((movie) => (
        <Mui.Grid key={movie.id} size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
          <Mui.Card sx={{ height: '100%' }}>
            <Mui.CardActionArea onClick={() => navigate(`/movies/${movie.id}`)}>
              <Mui.CardMedia
                component="img"
                height="240"
                image={movie.posterUrl ?? 'https://placehold.co/300x450?text=No+Poster'}
                alt={movie.title}
                sx={{ objectFit: 'cover' }}
              />
              <Mui.CardContent sx={{ p: 1.5 }}>
                <Mui.Typography variant="subtitle2" noWrap>{movie.title}</Mui.Typography>
                <Mui.Typography variant="caption" color="text.secondary">{movie.year ?? '—'}</Mui.Typography>
              </Mui.CardContent>
            </Mui.CardActionArea>
          </Mui.Card>
        </Mui.Grid>
      ))}
    </Mui.Grid>
  );
}
