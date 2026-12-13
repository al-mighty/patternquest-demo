FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/shared ./packages/shared
COPY packages/backend ./packages/backend
RUN npm ci --omit=dev --no-fund --no-audit && \
    npm install -g "typescript@$(node -p "require('./package-lock.json').packages['node_modules/typescript'].version")"
RUN tsc -p packages/shared --skipLibCheck && \
    npm pkg set main=dist/index.js types=dist/index.d.ts -w packages/shared && \
    npm run build -w packages/backend
RUN find node_modules -type f \( -name '*.d.ts' -o -name '*.map' \) -delete
FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages/shared/package.json ./packages/shared/
COPY --from=build /app/packages/shared/dist ./packages/shared/dist
COPY --from=build /app/packages/backend/dist ./packages/backend/dist
ENV NODE_ENV=production
USER node
CMD ["node", "packages/backend/dist/main.js"]
