# ==============================================================================
# MULTI-STAGE DOCKERFILE: REACT 19 + VITE + TAILWIND CSS
# Standard: Node 20 Builder -> Ultra-Lean Nginx Alpine Production Web Server
# ==============================================================================

# ------------------------------------------------------------------------------
# Stage 1: Build Static Web Assets
# ------------------------------------------------------------------------------
FROM node:20-alpine AS builder
WORKDIR /app

# Copy dependency manifests
COPY package.json package-lock.json ./

# Install clean dependencies
RUN npm ci

# Copy source code dan konfigurasi
COPY . .

# Build production bundle (HTML, CSS, JS) ke folder /app/dist
RUN npm run build

# ------------------------------------------------------------------------------
# Stage 2: Minimalist Nginx Web Server Runtime
# ------------------------------------------------------------------------------
FROM nginx:1.27-alpine
WORKDIR /usr/share/nginx/html

# Hapus default welcome page Nginx
RUN rm -rf ./*

# Copy konfigurasi Nginx SPA (routing React Router + Gzip)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy static assets hasil build dari Stage 1
COPY --from=builder /app/dist .

# Expose port HTTP default Nginx
EXPOSE 80

# Jalankan Nginx di foreground
CMD ["nginx", "-g", "daemon off;"]
