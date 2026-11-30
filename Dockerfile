FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY src ./src
COPY tessdata ./tessdata
RUN mkdir -p uploads && chown node:node uploads
ENV NODE_ENV=production TESSDATA_PATH=/app/tessdata
EXPOSE 4000
USER node
CMD ["node", "src/server.js"]
