FROM node:20-alpine AS builder

WORKDIR /app

RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm install   # ✅ FIXED

COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine AS production

WORKDIR /app

RUN apk add --no-cache dumb-init openssl

COPY package*.json ./
RUN npm install --omit=dev   # ✅ FIXED (modern way)

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY prisma ./prisma

RUN mkdir -p /app/uploads/photos /app/uploads/documents /app/uploads/logos /app/uploads/resumes /app/logs && chown -R node:node /app

USER node

EXPOSE 4000

CMD ["dumb-init", "node", "dist/server.js"]