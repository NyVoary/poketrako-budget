FROM php:8.4-fpm-alpine

# Install system dependencies
RUN apk add --no-cache \
    git \
    curl \
    libpng-dev \
    libpq-dev \
    zip \
    unzip \
    oniguruma-dev \
    libxml2-dev

# Install PHP extensions
# Note: ctype, tokenizer, pdo are already bundled in php:8.4-fpm-alpine
RUN docker-php-ext-install \
    pdo_pgsql \
    pgsql \
    bcmath \
    mbstring \
    xml

# Install Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Copy entrypoint script
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

# Copy composer files - layer caching: only re-run install if these change
COPY composer.json composer.lock ./

# Pre-install dependencies in the image layer for faster container startup.
# The entrypoint will re-run composer install using the bind-mounted code,
# ensuring binaries are always compiled for the container's Linux environment.
RUN composer install --no-scripts --no-autoloader --prefer-dist

EXPOSE 9000

ENTRYPOINT ["entrypoint.sh"]
