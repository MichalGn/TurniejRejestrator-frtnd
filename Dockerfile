#Przygotowanie 
#rm -rf dist

#Wyczyszczenie pamieci w Angularze
#npm cache clean --force
#rm -rf node_modules/
#rm package-lock.json
#npm install

#sudo docker build -t turniejrejestrator-frtnd_image .

#sudo docker save -o turniejrejestrator-frtnd-260724.tar turniejrejestrator-frtnd_image
#sudo chmod 777 ./turniejrejestrator-frtnd_image-251001.tar 

#NA SERWERZE
#sudo docker load -i turniejrejestrator-frtnd_image-250726.tar 

#stage 1  (build app)
FROM node:lts AS node
WORKDIR /app
COPY . .

RUN npm install

RUN npm run build --prod 

# #stage 2  (serve app with nginx)
FROM nginx:alpine
#kopiuję plik ze swoją konfiguracją (potrzebny do edytowania zgłoszenia)
COPY default.conf /etc/nginx/conf.d/default.conf  
COPY --from=node /app/dist/TurniejRejstrator-frtnd/browser/ /usr/share/nginx/html/

# Ensure the env.template.js file is copied to the correct location
##COPY src/assets/env.template.js /usr/share/nginx/html/assets/env.template.js
COPY public/env.template.js /usr/share/nginx/html/assets/env.template.js

# When the container starts, replace the env.js with values from environment variables
#CMD ["/bin/sh",  "-c",  "envsubst < /usr/share/nginx/html/assets/env.template.js > /usr/share/nginx/html/assets/env.js && exec nginx -g 'daemon off;'"]
CMD ["/bin/sh", "-c", "envsubst < /usr/share/nginx/html/env.template.js > /usr/share/nginx/html/env.js && exec nginx -g 'daemon off;'"]
##CMD ["/bin/sh", "-c", "envsubst < /usr/share/nginx/html/assets/env.template.js > /usr/share/nginx/html/env.js && exec nginx -g 'daemon off;'"]

