FROM node:24-bookworm-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json ./
COPY config ./config
COPY migrations ./migrations
COPY src ./src
RUN npm run build

FROM build AS runtime
ENV NODE_ENV=production
USER node
EXPOSE 3000

CMD ["sh", "-c", "node node_modules/sequelize-cli/lib/sequelize db:migrate --env production --config dist/config/database.js --migrations-path dist/migrations && exec node dist/src/server.js"]