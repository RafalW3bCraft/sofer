FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY server/package*.json ./server/
RUN cd server && npm ci
COPY server ./server
COPY shared ./shared
COPY tsconfig.base.json ./tsconfig.base.json
COPY client/src/content/lessons.json ./client/src/content/lessons.json
RUN cd server && npm run build && npm prune --omit=dev

FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production PORT=8080
WORKDIR /app/server
COPY --from=build /app/server/package*.json ./
COPY --from=build /app/server/node_modules ./node_modules
COPY --from=build /app/server/dist ./dist
USER node
EXPOSE 8080
CMD ["node", "dist/index.js"]
