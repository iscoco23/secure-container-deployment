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
RUN apk add --no-cache \
    busybox=1.37.0-r34 \
    busybox-binsh=1.37.0-r34 \
    ssl_client=1.37.0-r34 \
    libcrypto3=3.5.10-r0 \
    libssl3=3.5.10-r0 \
    musl=1.2.5-r24 \
    musl-utils=1.2.5-r24 \
    zlib=1.4-r0

# Runtime starts with node; npm is unused and brings extra vulnerable packages
RUN rm -rf /usr/local/lib/node_modules/npm \
    /usr/local/lib/node_modules/corepack \
    /usr/local/bin/npm \
    /usr/local/bin/npx \


USER node
EXPOSE 8000 8001

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:8001/health').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "src/index.js"]
