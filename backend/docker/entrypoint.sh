#!/bin/sh
set -e

echo "==> Installing Composer dependencies (container environment)..."
composer install --no-interaction --prefer-dist --optimize-autoloader

echo "==> Setting storage permissions..."
chown -R www-data:www-data storage bootstrap/cache
chmod -R 775 storage bootstrap/cache

echo "==> Starting PHP-FPM..."
exec php-fpm
