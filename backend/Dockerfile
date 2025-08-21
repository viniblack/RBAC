FROM php:8.4-fpm

# Instalar dependências do sistema e Nginx
RUN apt-get update && apt-get install -y \
    default-mysql-client \
    nginx \
    && rm -rf /var/lib/apt/lists/*

# Instalar extensões PHP
RUN docker-php-ext-install pdo pdo_mysql

# Copiar composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Definir diretório de trabalho
WORKDIR /var/www/html

# Copiar arquivos do projeto
COPY . .

# Instalar dependências do PHP
RUN composer install

# Permissões
RUN chown -R www-data:www-data /var/www/html && chmod -R 755 /var/www/html

# Copiar configuração do Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expõe a porta 80
EXPOSE 80

# Comando para iniciar Nginx + PHP-FPM juntos
CMD ["sh", "-c", "php-fpm & nginx -g 'daemon off;'"]
