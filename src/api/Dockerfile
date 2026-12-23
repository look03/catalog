# Используем официальный Node.js образ (LTS)
FROM node:26.15.1-bookworm-slim

# nest start --watch убивает дерево процессов через ps; в slim-образе его нет
RUN apt-get update \
  && apt-get install -y --no-install-recommends procps \
  && rm -rf /var/lib/apt/lists/*

# Создаем директорию приложения
WORKDIR /app

# Копируем package.json и package-lock.json (если есть)
COPY package*.json ./

RUN npm install --production

COPY . .

EXPOSE 3000

CMD npm run start:dev