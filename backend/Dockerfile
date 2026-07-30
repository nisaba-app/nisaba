FROM node:26-alpine

WORKDIR /workspace/backend

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3001

CMD ["npm", "run", "dev"]