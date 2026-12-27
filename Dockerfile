FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8000
ENV INTERNAL_PORT=8001

COPY --from=build /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src

# upgrade vulnerabilities libraries
RUN apk upgrade --no-cache

# Runtime starts with node; npm is unused and brings extra vulnerable packages
RUN rm -rf /usr/local/lib/node_modules/npm \
    /usr/local/lib/node_modules/corepack \
    /usr/local/bin/npm \
    /usr/local/bin/npx

USER node
EXPOSE 8000 8001

CMD ["node", "src/index.js"]
