FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Set default environment
ENV TEST_ENV=dev

# Run tests by default
CMD ["npm", "test"]
