FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY src ./src
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q -O - http://127.0.0.1:4000/health || exit 1
CMD ["node", "src/server.js"]
