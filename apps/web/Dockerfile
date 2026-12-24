FROM node:22-alpine AS base
WORKDIR /app

COPY package.json ./
COPY packages/shared/package.json ./packages/shared/
COPY apps/web/package.json ./apps/web/

RUN npm install --workspaces --include-workspace-root

COPY tsconfig.base.json ./
COPY packages/shared ./packages/shared
COPY apps/web ./apps/web

RUN npm run build --workspace=@classarena/shared && npm run build --workspace=@classarena/web

EXPOSE 3000
CMD ["npm", "run", "start", "--workspace=@classarena/web"]
