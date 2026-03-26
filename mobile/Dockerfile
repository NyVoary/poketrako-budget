FROM node:20-alpine

WORKDIR /app

# Copy package files first for layer caching
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

# Copy the rest of the application
COPY . .

EXPOSE 8100

# Start Ionic dev server, binding to all interfaces so Docker can expose it
CMD ["npx", "ionic", "serve", "--host", "0.0.0.0", "--port", "8100", "--no-open"]
