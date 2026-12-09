FROM node:22-alpine
WORKDIR /app

# Dépendances d'abord pour profiter du cache Docker
COPY package.json ./
RUN npm install --omit=dev

COPY src ./src
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
