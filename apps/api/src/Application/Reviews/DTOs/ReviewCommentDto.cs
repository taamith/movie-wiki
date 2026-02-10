namespace MovieWiki.Application.Reviews.DTOs;

public record ReviewCommentDto(
    Guid Id,
    Guid ReviewId,
    Guid UserId,
    string UserName,
    string Body,
    DateTime CreatedAt,
    DateTime? UpdatedAt
);
