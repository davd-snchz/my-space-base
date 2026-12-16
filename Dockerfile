# syntax=docker/dockerfile:1
#
# Build context: the repo root (the web reads brand/ and content/ at build time).
#
#   Web (default target):  docker build -t my-space-base .
#                          docker run --rm -p 8080:80 my-space-base
#   With drafts:           docker build --build-arg SHOW_DRAFTS=1 -t my-space-base:preview .
#   Brand images:          docker build --target templates -t my-space-base-templates .
#                          docker run --rm -v "$PWD/brand/templates/out:/repo/brand/templates/out" my-space-base-templates
#
# More in web/README.md ("Docker").

ARG NODE_VERSION=22
ARG PLAYWRIGHT_VERSION=1.63.0

# --- web dependencies (cached while package-lock.json does not change) ---
FROM node:${NODE_VERSION}-alpine AS web-deps
WORKDIR /repo/web
COPY web/package.json web/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

# --- static build: tokens (Style Dictionary) + astro build ---
FROM web-deps AS web-build
ARG SHOW_DRAFTS=
ENV SHOW_DRAFTS=${SHOW_DRAFTS}
WORKDIR /repo
COPY brand ./brand
COPY content ./content
COPY web ./web
WORKDIR /repo/web
RUN npm run build

# --- brand images (optional): Playwright + Chromium, renders to brand/templates/out ---
FROM mcr.microsoft.com/playwright:v${PLAYWRIGHT_VERSION}-noble AS templates
WORKDIR /repo/brand/templates
COPY brand/templates/package.json brand/templates/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
WORKDIR /repo
COPY brand ./brand
COPY content ./content
COPY web ./web
WORKDIR /repo/brand/templates
CMD ["npm", "run", "render"]

# --- runtime: nginx serving the static site ---
FROM nginx:1.29-alpine AS web
COPY web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=web-build /repo/web/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
