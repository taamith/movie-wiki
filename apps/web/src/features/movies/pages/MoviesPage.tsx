import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as Mui from '@/shared/ui/mui';
import * as Icons from '@/shared/ui/icons';
import { useMovies } from '../api/movies.hooks';
import type { MoviesSearchParams } from '../types/movie.types';

export function MoviesPage() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState('');
  const [params, setParams] = useState<MoviesSearchParams>({
    sort: 'popular',
    page: 1,
    pageSize: 20,
  });

  const { data, isLoading } = useMovies(params);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setParams((p) => ({ ...p, q: searchInput || undefined, page: 1 }));
  };

  const handleSortChange = (sort: string) => {
    setParams((p) => ({ ...p, sort, page: 1 }));
  };

  const handleFilterChange = (key: keyof MoviesSearchParams, value: string) => {
    setParams((p) => ({ ...p, [key]: value || undefined, page: 1 }));
  };

  return (
    <Mui.Box>
      <Mui.Typography variant="h4" mb={3}>
        Explore Movies
      </Mui.Typography>

      {/* Search bar */}
      <Mui.Box component="form" onSubmit={handleSearch} display="flex" gap={1} mb={3}>
        <Mui.TextField
          size="small"
          placeholder="Search movies by title..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          sx={{ flexGrow: 1, maxWidth: 500 }}
          slotProps={{ input: { startAdornment: <Icons.SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> } }}
        />
        <Mui.Button type="submit" variant="contained">
          Search
        </Mui.Button>
      </Mui.Box>

      {/* Filters */}
      <Mui.Box display="flex" gap={2} mb={3} flexWrap="wrap">
        <Mui.FormControl size="small" sx={{ minWidth: 120 }}>
          <Mui.InputLabel>Sort</Mui.InputLabel>
          <Mui.Select
            label="Sort"
            value={params.sort ?? 'popular'}
            onChange={(e) => handleSortChange(e.target.value)}
          >
            <Mui.MenuItem value="popular">Trending</Mui.MenuItem>
            <Mui.MenuItem value="rating">Highest Rated</Mui.MenuItem>
            <Mui.MenuItem value="newest">Newest</Mui.MenuItem>
            <Mui.MenuItem value="reviewed">Most Reviewed</Mui.MenuItem>
          </Mui.Select>
        </Mui.FormControl>

        <Mui.TextField
          size="small"
          label="Genre"
          placeholder="e.g. Drama"
          value={params.genre ?? ''}
          onChange={(e) => handleFilterChange('genre', e.target.value)}
          sx={{ width: 130 }}
        />
        <Mui.TextField
          size="small"
          label="Language"
          placeholder="e.g. en"
          value={params.language ?? ''}
          onChange={(e) => handleFilterChange('language', e.target.value)}
          sx={{ width: 130 }}
        />
        <Mui.TextField
          size="small"
          label="Country"
          placeholder="e.g. US"
          value={params.country ?? ''}
          onChange={(e) => handleFilterChange('country', e.target.value)}
          sx={{ width: 130 }}
        />
        <Mui.TextField
          size="small"
          label="Year From"
          type="number"
          value={params.yearFrom ?? ''}
          onChange={(e) => handleFilterChange('yearFrom', e.target.value)}
          sx={{ width: 110 }}
        />
        <Mui.TextField
          size="small"
          label="Year To"
          type="number"
          value={params.yearTo ?? ''}
          onChange={(e) => handleFilterChange('yearTo', e.target.value)}
          sx={{ width: 110 }}
        />
      </Mui.Box>

      {/* Movie grid */}
      {isLoading ? (
        <Mui.Box display="flex" justifyContent="center" py={6}>
          <Mui.CircularProgress />
        </Mui.Box>
      ) : !data?.items.length ? (
        <Mui.Typography color="text.secondary" textAlign="center" py={6}>
          No movies found. Try adjusting your search or filters.
        </Mui.Typography>
      ) : (
        <Mui.Grid container spacing={2}>
          {data.items.map((movie) => (
            <Mui.Grid key={movie.id} size={{ xs: 6, sm: 4, md: 3, lg: 2.4 }}>
              <Mui.Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  '&:hover': { transform: 'scale(1.03)' },
                }}
              >
                <Mui.CardActionArea onClick={() => navigate(`/movies/${movie.id}`)}>
                  <Mui.CardMedia
                    component="img"
                    height="320"
                    image={movie.posterUrl ?? 'https://placehold.co/300x450?text=No+Poster'}
                    alt={movie.title}
                    sx={{ objectFit: 'cover' }}
                  />
                  <Mui.CardContent sx={{ flexGrow: 1, p: 1.5 }}>
                    <Mui.Typography variant="subtitle2" noWrap title={movie.title}>
                      {movie.title}
                    </Mui.Typography>
                    <Mui.Box display="flex" justifyContent="space-between" alignItems="center" mt={0.5}>
                      <Mui.Typography variant="caption" color="text.secondary">
                        {movie.year ?? '—'}
                      </Mui.Typography>
                      <Mui.Box display="flex" alignItems="center" gap={0.3}>
                        <Icons.StarIcon sx={{ fontSize: 14, color: 'secondary.main' }} />
                        <Mui.Typography variant="caption" fontWeight={600}>
                          {movie.averageUserRating?.toFixed(1) ??
                            movie.externalRating?.toFixed(1) ??
                            '—'}
                        </Mui.Typography>
                      </Mui.Box>
                    </Mui.Box>
                    <Mui.Box display="flex" gap={0.5} mt={0.5} flexWrap="wrap">
                      {movie.genres.slice(0, 2).map((g) => (
                        <Mui.Chip key={g} label={g} size="small" sx={{ fontSize: 10, height: 20 }} />
                      ))}
                    </Mui.Box>
                  </Mui.CardContent>
                </Mui.CardActionArea>
              </Mui.Card>
            </Mui.Grid>
          ))}
        </Mui.Grid>
      )}
    </Mui.Box>
  );
}
