FROM node:22-alpine
ENV NODE_ENV=production PORT=8080
WORKDIR /app
COPY package.json ./
COPY server ./server
COPY index.html ./
COPY pages ./pages
COPY assets ./assets
COPY css ./css
COPY js ./js
EXPOSE 8080
USER node
CMD ["npm", "start"]

