# Use a lightweight Node.js image
FROM node:lts-alpine

# Create app director
WORKDIR /usr/src/app

# Copy package files first (for better caching)
COPY package*.json ./

# Install dependencies
RUN npm install --only=production

# Copy the rest of the app
COPY . .

#Exporse the port the app uses
EXPOSE 3000

# Start the app
CMD ["node", "index.js"]