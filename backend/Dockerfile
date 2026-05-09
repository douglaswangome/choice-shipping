FROM golang:1.26-alpine AS builder

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .

# Build the server
RUN CGO_ENABLED=0 GOOS=linux go build -o api .

# Build the seed as a separate binary
RUN CGO_ENABLED=0 GOOS=linux go build -o seed ./cmd/seed

FROM alpine:latest

RUN apk --no-cache add ca-certificates tzdata

WORKDIR /app

COPY --from=builder /app/api .
COPY --from=builder /app/seed .
COPY --from=builder /app/migrations ./migrations
COPY --from=builder /app/assets ./assets

EXPOSE 8080

CMD ["./api"]