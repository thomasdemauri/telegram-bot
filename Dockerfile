FROM denoland/deno:2.9.8

WORKDIR /app

COPY deno.json deno.lock ./
COPY src ./src
RUN chown -R deno:deno /app

USER deno
RUN deno cache --frozen src/mcp/http.ts

ENV MCP_HOSTNAME=0.0.0.0 \
    MCP_PORT=8787
EXPOSE 8787

CMD ["run", "--cached-only", "--allow-net", "--allow-env", "--allow-read", "src/mcp/http.ts"]
