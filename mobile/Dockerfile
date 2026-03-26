FROM node:20-alpine

WORKDIR /app

# Copy package files first for layer caching
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

# Copy the rest of the application
COPY . .

EXPOSE 8100

# Start Vite dev server directly (no need for Ionic CLI wrapper)
CMD ["npx", "vite", "--host", "0.0.0.0", "--port", "8100"]
