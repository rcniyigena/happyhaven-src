# syntax=docker/dockerfile:1

# Happy Haven — full site (pages, welcome video, newsletter sign-up, AI assistant).
# Build:  docker build -t happyhaven .
# Run:    docker run -p 80:8080 --env-file "$HOME/happyhaven-runtime.env" happyhaven

FROM node:22-alpine AS build
WORKDIR /app

# Install dependencies first so this layer is reused when only the code changes.
COPY package.json ./
RUN npm install --no-audit --no-fund

COPY . .

# Build for a plain Node server instead of Lovable's Cloudflare target.
ENV NITRO_PRESET=node_server
ENV NODE_OPTIONS=--max-old-space-size=2048
# Photos, PDFs and the video are served from Lovable's storage; override with
# your own origin (e.g. an S3/CloudFront URL) once the files are copied there.
ARG VITE_ASSET_ORIGIN=https://happyhaven.lovable.app
ENV VITE_ASSET_ORIGIN=$VITE_ASSET_ORIGIN
RUN npx vite build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080

COPY --from=build /app/.output ./.output

CMD ["node", ".output/server/index.mjs"]
