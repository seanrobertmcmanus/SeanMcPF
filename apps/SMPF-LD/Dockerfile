# Dockerfile for SMPF-LD (Lambda Functions - Local Development)

FROM node:20-alpine

WORKDIR /app

# Install pnpm
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate

# Copy package files
COPY package.json pnpm-lock.yaml* ./

# Install dependencies
RUN pnpm install

# Copy application code
COPY . .

EXPOSE 9000

CMD ["node", "index.js"]

