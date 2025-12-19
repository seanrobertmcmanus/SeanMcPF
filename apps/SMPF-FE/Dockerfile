# Development Dockerfile for SMPF-FE (TanStack Start)
# For production, use a separate Dockerfile.prod with multi-stage build

FROM node:20-alpine

WORKDIR /app

# Install pnpm
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate

# Copy package files
COPY package.json pnpm-lock.yaml* .npmrc* ./

# Install dependencies
RUN pnpm install --shamefully-hoist || pnpm install

# Copy application code
COPY . .

EXPOSE 3000
EXPOSE 24678

# Development server with hot reload
CMD ["sh", "-c", "pnpm run dev --host 0.0.0.0"]

