using MovieWiki.Domain.Entities;
using MovieWiki.Domain.Interfaces;

namespace MovieWiki.Infrastructure.Services;

public class StubMovieMetadataProvider : IMovieMetadataProvider
{
    private static readonly List<CachedMovie> _stubMovies = GenerateStubMovies();

    public Task<CachedMovie?> GetMovieByIdAsync(string movieId, CancellationToken cancellationToken = default)
    {
        var movie = _stubMovies.FirstOrDefault(m => m.Id == movieId);
        return Task.FromResult(movie);
    }

    public Task<IReadOnlyList<CachedMovie>> SearchMoviesAsync(string query, int page = 1, CancellationToken cancellationToken = default)
    {
        var results = _stubMovies
            .Where(m => m.Title.Contains(query, StringComparison.OrdinalIgnoreCase))
            .Skip((page - 1) * 20)
            .Take(20)
            .ToList();

        return Task.FromResult<IReadOnlyList<CachedMovie>>(results);
    }

    public Task<IReadOnlyList<CachedMovie>> DiscoverMoviesAsync(
        string? genre = null, string? language = null, string? country = null,
        int? yearFrom = null, int? yearTo = null, string sort = "popular",
        int page = 1, CancellationToken cancellationToken = default)
    {
        var query = _stubMovies.AsEnumerable();

        if (!string.IsNullOrEmpty(genre))
            query = query.Where(m => m.GenresJson?.Contains(genre, StringComparison.OrdinalIgnoreCase) == true);
        if (!string.IsNullOrEmpty(language))
            query = query.Where(m => m.LanguagesJson?.Contains(language, StringComparison.OrdinalIgnoreCase) == true);
        if (!string.IsNullOrEmpty(country))
            query = query.Where(m => m.CountryCode == country);
        if (yearFrom.HasValue)
            query = query.Where(m => m.Year >= yearFrom.Value);
        if (yearTo.HasValue)
            query = query.Where(m => m.Year <= yearTo.Value);

        var results = query.Skip((page - 1) * 20).Take(20).ToList();
        return Task.FromResult<IReadOnlyList<CachedMovie>>(results);
    }

    public Task<IReadOnlyList<CachedMovie>> GetSimilarMoviesAsync(string movieId, CancellationToken cancellationToken = default)
    {
        var movie = _stubMovies.FirstOrDefault(m => m.Id == movieId);
        if (movie == null)
            return Task.FromResult<IReadOnlyList<CachedMovie>>(new List<CachedMovie>());

        var similar = _stubMovies
            .Where(m => m.Id != movieId)
            .Take(6)
            .ToList();

        return Task.FromResult<IReadOnlyList<CachedMovie>>(similar);
    }

    private static List<CachedMovie> GenerateStubMovies()
    {
        return new List<CachedMovie>
        {
            new() { Id = "1", Title = "The Shawshank Redemption", OriginalTitle = "The Shawshank Redemption", Year = 1994, Runtime = 142, Synopsis = "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.", PosterUrl = "https://placehold.co/300x450?text=Shawshank", GenresJson = "[\"Drama\"]", LanguagesJson = "[\"en\"]", CountryCode = "US", CertificationCode = "R", KeywordsJson = "[\"prison\",\"hope\",\"friendship\"]", CastJson = "[{\"name\":\"Tim Robbins\",\"character\":\"Andy Dufresne\"},{\"name\":\"Morgan Freeman\",\"character\":\"Ellis Redding\"}]", CrewJson = "[{\"name\":\"Frank Darabont\",\"job\":\"Director\"}]", ExternalRating = 9.3, CachedAt = DateTime.UtcNow, ExpiresAt = DateTime.UtcNow.AddDays(7) },
            new() { Id = "2", Title = "The Godfather", OriginalTitle = "The Godfather", Year = 1972, Runtime = 175, Synopsis = "The aging patriarch of an organized crime dynasty transfers control to his reluctant son.", PosterUrl = "https://placehold.co/300x450?text=Godfather", GenresJson = "[\"Crime\",\"Drama\"]", LanguagesJson = "[\"en\",\"it\"]", CountryCode = "US", CertificationCode = "R", KeywordsJson = "[\"mafia\",\"family\",\"crime\"]", CastJson = "[{\"name\":\"Marlon Brando\",\"character\":\"Don Vito Corleone\"},{\"name\":\"Al Pacino\",\"character\":\"Michael Corleone\"}]", CrewJson = "[{\"name\":\"Francis Ford Coppola\",\"job\":\"Director\"}]", ExternalRating = 9.2, CachedAt = DateTime.UtcNow, ExpiresAt = DateTime.UtcNow.AddDays(7) },
            new() { Id = "3", Title = "The Dark Knight", OriginalTitle = "The Dark Knight", Year = 2008, Runtime = 152, Synopsis = "When the menace known as the Joker wreaks havoc on Gotham, Batman must accept one of the greatest psychological and physical tests.", PosterUrl = "https://placehold.co/300x450?text=DarkKnight", GenresJson = "[\"Action\",\"Crime\",\"Drama\"]", LanguagesJson = "[\"en\"]", CountryCode = "US", CertificationCode = "PG-13", KeywordsJson = "[\"superhero\",\"joker\",\"batman\"]", CastJson = "[{\"name\":\"Christian Bale\",\"character\":\"Bruce Wayne\"},{\"name\":\"Heath Ledger\",\"character\":\"Joker\"}]", CrewJson = "[{\"name\":\"Christopher Nolan\",\"job\":\"Director\"}]", ExternalRating = 9.0, CachedAt = DateTime.UtcNow, ExpiresAt = DateTime.UtcNow.AddDays(7) },
            new() { Id = "4", Title = "Pulp Fiction", OriginalTitle = "Pulp Fiction", Year = 1994, Runtime = 154, Synopsis = "The lives of two mob hitmen, a boxer, a gangster and his wife intertwine in four tales of violence and redemption.", PosterUrl = "https://placehold.co/300x450?text=PulpFiction", GenresJson = "[\"Crime\",\"Drama\"]", LanguagesJson = "[\"en\"]", CountryCode = "US", CertificationCode = "R", KeywordsJson = "[\"nonlinear\",\"hitman\",\"crime\"]", CastJson = "[{\"name\":\"John Travolta\",\"character\":\"Vincent Vega\"},{\"name\":\"Samuel L. Jackson\",\"character\":\"Jules Winnfield\"}]", CrewJson = "[{\"name\":\"Quentin Tarantino\",\"job\":\"Director\"}]", ExternalRating = 8.9, CachedAt = DateTime.UtcNow, ExpiresAt = DateTime.UtcNow.AddDays(7) },
            new() { Id = "5", Title = "Spirited Away", OriginalTitle = "Sen to Chihiro no Kamikakushi", Year = 2001, Runtime = 125, Synopsis = "During her family's move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches and spirits.", PosterUrl = "https://placehold.co/300x450?text=SpiritedAway", GenresJson = "[\"Animation\",\"Adventure\",\"Family\"]", LanguagesJson = "[\"ja\"]", CountryCode = "JP", CertificationCode = "PG", KeywordsJson = "[\"anime\",\"spirit\",\"fantasy\"]", CastJson = "[{\"name\":\"Rumi Hiiragi\",\"character\":\"Chihiro\"},{\"name\":\"Miyu Irino\",\"character\":\"Haku\"}]", CrewJson = "[{\"name\":\"Hayao Miyazaki\",\"job\":\"Director\"}]", ExternalRating = 8.6, CachedAt = DateTime.UtcNow, ExpiresAt = DateTime.UtcNow.AddDays(7) },
            new() { Id = "6", Title = "Parasite", OriginalTitle = "Gisaengchung", Year = 2019, Runtime = 132, Synopsis = "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.", PosterUrl = "https://placehold.co/300x450?text=Parasite", GenresJson = "[\"Comedy\",\"Drama\",\"Thriller\"]", LanguagesJson = "[\"ko\"]", CountryCode = "KR", CertificationCode = "R", KeywordsJson = "[\"class\",\"wealth\",\"satire\"]", CastJson = "[{\"name\":\"Song Kang-ho\",\"character\":\"Ki-taek\"},{\"name\":\"Choi Woo-shik\",\"character\":\"Ki-woo\"}]", CrewJson = "[{\"name\":\"Bong Joon-ho\",\"job\":\"Director\"}]", ExternalRating = 8.5, CachedAt = DateTime.UtcNow, ExpiresAt = DateTime.UtcNow.AddDays(7) },
            new() { Id = "7", Title = "Inception", OriginalTitle = "Inception", Year = 2010, Runtime = 148, Synopsis = "A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.", PosterUrl = "https://placehold.co/300x450?text=Inception", GenresJson = "[\"Action\",\"Adventure\",\"Sci-Fi\"]", LanguagesJson = "[\"en\"]", CountryCode = "US", CertificationCode = "PG-13", KeywordsJson = "[\"dream\",\"heist\",\"mind\"]", CastJson = "[{\"name\":\"Leonardo DiCaprio\",\"character\":\"Cobb\"},{\"name\":\"Joseph Gordon-Levitt\",\"character\":\"Arthur\"}]", CrewJson = "[{\"name\":\"Christopher Nolan\",\"job\":\"Director\"}]", ExternalRating = 8.8, CachedAt = DateTime.UtcNow, ExpiresAt = DateTime.UtcNow.AddDays(7) },
            new() { Id = "8", Title = "Interstellar", OriginalTitle = "Interstellar", Year = 2014, Runtime = 169, Synopsis = "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.", PosterUrl = "https://placehold.co/300x450?text=Interstellar", GenresJson = "[\"Adventure\",\"Drama\",\"Sci-Fi\"]", LanguagesJson = "[\"en\"]", CountryCode = "US", CertificationCode = "PG-13", KeywordsJson = "[\"space\",\"time\",\"wormhole\"]", CastJson = "[{\"name\":\"Matthew McConaughey\",\"character\":\"Cooper\"},{\"name\":\"Anne Hathaway\",\"character\":\"Brand\"}]", CrewJson = "[{\"name\":\"Christopher Nolan\",\"job\":\"Director\"}]", ExternalRating = 8.7, CachedAt = DateTime.UtcNow, ExpiresAt = DateTime.UtcNow.AddDays(7) },
            new() { Id = "9", Title = "3 Idiots", OriginalTitle = "3 Idiots", Year = 2009, Runtime = 170, Synopsis = "Two friends are searching for their long lost companion. They revisit their college days and recall the memories of their friend.", PosterUrl = "https://placehold.co/300x450?text=3Idiots", GenresJson = "[\"Comedy\",\"Drama\"]", LanguagesJson = "[\"hi\"]", CountryCode = "IN", CertificationCode = "PG-13", KeywordsJson = "[\"college\",\"friendship\",\"education\"]", CastJson = "[{\"name\":\"Aamir Khan\",\"character\":\"Rancho\"},{\"name\":\"R. Madhavan\",\"character\":\"Farhan\"}]", CrewJson = "[{\"name\":\"Rajkumar Hirani\",\"job\":\"Director\"}]", ExternalRating = 8.4, CachedAt = DateTime.UtcNow, ExpiresAt = DateTime.UtcNow.AddDays(7) },
            new() { Id = "10", Title = "Amelie", OriginalTitle = "Le Fabuleux Destin d'Amelie Poulain", Year = 2001, Runtime = 122, Synopsis = "Amelie is an innocent and naive girl in Paris with her own sense of justice. She decides to help those around her and discovers love.", PosterUrl = "https://placehold.co/300x450?text=Amelie", GenresJson = "[\"Comedy\",\"Romance\"]", LanguagesJson = "[\"fr\"]", CountryCode = "FR", CertificationCode = "R", KeywordsJson = "[\"paris\",\"whimsy\",\"romance\"]", CastJson = "[{\"name\":\"Audrey Tautou\",\"character\":\"Amelie\"},{\"name\":\"Mathieu Kassovitz\",\"character\":\"Nino\"}]", CrewJson = "[{\"name\":\"Jean-Pierre Jeunet\",\"job\":\"Director\"}]", ExternalRating = 8.3, CachedAt = DateTime.UtcNow, ExpiresAt = DateTime.UtcNow.AddDays(7) },
        };
    }
}
