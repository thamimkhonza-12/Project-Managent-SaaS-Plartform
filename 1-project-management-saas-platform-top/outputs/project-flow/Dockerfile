FROM node:22-alpine AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app/server
COPY server/package*.json ./
RUN npm install --omit=dev
COPY server/src ./src
COPY server/migrations ./migrations
COPY --from=client-build /app/client/dist ./client/dist
ENV PORT=10000
EXPOSE 10000
CMD ["sh","-c","npm run migrate && npm start"]
