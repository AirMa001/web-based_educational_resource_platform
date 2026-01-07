# CHANGE THIS LINE: Use 'slim' instead of 'alpine'
FROM node:18-slim

WORKDIR /app

COPY package*.json ./

RUN apt-get update -y && apt-get install -y openssl

RUN npm install --legacy-peer-deps

COPY . .

RUN npx prisma generate

EXPOSE 5000

CMD ["npm", "start"]