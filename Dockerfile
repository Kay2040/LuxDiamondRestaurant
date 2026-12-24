FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY . .
RUN dotnet restore backend/RestaurantApi/RestaurantApi.csproj
RUN dotnet publish backend/RestaurantApi/RestaurantApi.csproj \
    --configuration Release \
    --no-restore \
    --output /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .

ENV ASPNETCORE_ENVIRONMENT=Production
ENV ASPNETCORE_HTTP_PORTS=3000
ENV DOTNET_HOSTBUILDER__RELOADCONFIGONCHANGE=false
ENV DOTNET_RUNNING_IN_CONTAINER=true
EXPOSE 3000

ENTRYPOINT ["dotnet", "RestaurantApi.dll"]