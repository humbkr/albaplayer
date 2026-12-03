## Client build phase
FROM node:26 AS build_client

ADD client /app
WORKDIR /app

# Node images ship without Yarn since Node 26.
RUN npm install -g yarn@1.22.22
RUN yarn install
RUN yarn build

## Server build phase
FROM golang:1.26 AS build_server

# Install GCC for target architecture (required for sqlite).
RUN dpkg --add-architecture amd64 \
    && apt-get update \
    && apt-get install -y --no-install-recommends gcc-x86-64-linux-gnu libc6-dev-amd64-cross

ADD server /app
WORKDIR /app

# Copy generated client code build from previous step
COPY --from=build_client /app/dist/ /app/frontend/dist/

# Install dependencies
RUN go mod download

# Read version from the client package.json (single source of truth).
COPY --from=build_client /app/package.json /tmp/client_package.json
RUN APP_VERSION=$(grep '"version"' /tmp/client_package.json | head -1 | sed 's/.*: *"//;s/".*//' ) \
    && CGO_ENABLED=1 GOOS=linux GOARCH=amd64 CC=x86_64-linux-gnu-gcc \
       go build -a -ldflags "-X github.com/humbkr/albaplayer/internal/version.Version=${APP_VERSION}" \
       -o /generated/alba .

# Copy default config files
RUN cp /app/build/prod.alba.yml /generated/alba.yml

# Create files and folder that can be mounted as volumes
RUN mkdir -p /generated/library /generated/covers \
    && touch /generated/app.log /generated/alba.db

## Final image
FROM debian

# Copy generated files from previous steps
COPY --from=build_server /generated/ /app/

# Make binary executable
RUN chmod +x /app/alba

ENTRYPOINT cd /app && ./alba serve

EXPOSE 8888
