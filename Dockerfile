FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html style.css materials.js lighting.js bakery.js fracture.js game.js /usr/share/nginx/html/

EXPOSE 80
