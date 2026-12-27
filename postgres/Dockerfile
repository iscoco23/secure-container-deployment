FROM postgres:16-alpine

# Official postgres:alpine can lag Alpine security packages.
# gosu is a Go binary and is not updated by apk.
USER root
RUN apk upgrade --no-cache
