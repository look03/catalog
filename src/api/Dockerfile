FROM node:26.15.1-bookworm-slim AS development

RUN apt-get update \
  && apt-get install -y --no-install-recommends procps \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN chmod +x scripts/docker-entrypoint.sh scripts/create-user.js

EXPOSE 3000

CMD ["scripts/docker-entrypoint.sh"]

FROM node:26.15.1-bookworm-slim AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:26.15.1-bookworm-slim AS production

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /app/dist ./dist
COPY scripts ./scripts

RUN mkdir -p uploads tmp \
  && chmod +x scripts/docker-entrypoint.sh scripts/create-user.js \
  && chown -R node:node /app

USER node

EXPOSE 3000

CMD ["scripts/docker-entrypoint.sh"]
