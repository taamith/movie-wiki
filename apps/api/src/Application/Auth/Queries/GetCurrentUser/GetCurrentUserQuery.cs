using MediatR;
using MovieWiki.Application.Auth.DTOs;

namespace MovieWiki.Application.Auth.Queries.GetCurrentUser;

public record GetCurrentUserQuery : IRequest<CurrentUserDto>;
