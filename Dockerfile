FROM node:24-bookworm-slim

ARG PORT=8081
ENV PORT=$PORT
EXPOSE $PORT 8082 8083

RUN npm install -g pnpm@10.28.1

WORKDIR /opt/MSA-App
COPY package.json pnpm-lock.yaml .npmrc ./
RUN pnpm install --frozen-lockfile

COPY . .

ARG NODE_ENV=development
ENV NODE_ENV=$NODE_ENV

ENTRYPOINT ["pnpm", "run"]
CMD ["web"]
