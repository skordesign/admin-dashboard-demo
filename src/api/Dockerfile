FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY SmartHub.slnx .
COPY SmartHub.Domain/SmartHub.Domain.csproj SmartHub.Domain/
COPY SmartHub.Application/SmartHub.Application.csproj SmartHub.Application/
COPY SmartHub.Infrastructure/SmartHub.Infrastructure.csproj SmartHub.Infrastructure/
COPY SmartHub.Api/SmartHub.Api.csproj SmartHub.Api/

RUN dotnet restore SmartHub.slnx

COPY . .

RUN dotnet publish SmartHub.Api/SmartHub.Api.csproj \
    -c Release \
    -o /app/publish \
    --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENTRYPOINT ["dotnet", "SmartHub.Api.dll"]
