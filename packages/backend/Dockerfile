FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/shared ./packages/shared
COPY packages/backend ./packages/backend
RUN npm ci --no-fund --no-audit
RUN ./node_modules/.bin/tsc -p packages/shared --skipLibCheck && \
    npm pkg set main=dist/index.js types=dist/index.d.ts -w packages/shared && \
    npm run build -w packages/backend && npm prune --omit=dev --no-fund --no-audit
FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages/shared/package.json ./packages/shared/
COPY --from=build /app/packages/shared/dist ./packages/shared/dist
COPY --from=build /app/packages/backend/dist ./packages/backend/dist
USER node
CMD ["node", "packages/backend/dist/main.js"]
