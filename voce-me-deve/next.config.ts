import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // O Postgres embutido (dev) carrega arquivos .wasm/.data: não deve ser empacotado.
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;
