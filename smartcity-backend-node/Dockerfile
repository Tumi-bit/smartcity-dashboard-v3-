FROM node:18-alpine
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm install 
COPY . . #
EXPOSE 4040
ENV PORT=4040
CMD ["node", "server.js"]