FROM nginx:alpine

RUN apk add --no-cache python3

WORKDIR /opt/accessflow

COPY configure.py ./
COPY public/ ./public/
COPY nginx.conf /etc/nginx/conf.d/default.conf

CMD ["sh", "-c", "python3 configure.py && exec nginx -g 'daemon off;'"]