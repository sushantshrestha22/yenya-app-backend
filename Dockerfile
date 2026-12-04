
# Stage 1
FROM node:24-alpine AS dependencies

WORKDIR /app

COPY package*.json ./

RUN npm ci

# Stage 2
FROM node:24-alpine AS builder

WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules

COPY . .

RUN npm run build

# Stage 3
FROM node:24-alpine AS production

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY --from=builder /app/dist ./dist

EXPOSE 5000

# Starting the application
CMD ["node", "dist/main.js"]