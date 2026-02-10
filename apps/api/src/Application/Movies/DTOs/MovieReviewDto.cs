namespace MovieWiki.Application.Movies.DTOs;

public record MovieReviewDto(
    Guid Id,
    string MovieId,
    Guid UserId,
    string UserName,
    int Rating,
    string Title,
    string Body,
    bool ContainsSpoilers,
    int HelpfulCount,
    int UnhelpfulCount,
    int CommentsCount,
    int? UserVoteValue,
    DateTime CreatedAt,
    DateTime? UpdatedAt
);
