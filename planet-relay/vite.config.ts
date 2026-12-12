import vinext from "vinext";
import { defineConfig } from "vite";
import { configureToolEnvironment } from "./scripts/tool-environment.mjs";

configureToolEnvironment(process.cwd());

export default defineConfig(async () => {
  const { cloudflare } = await import("@cloudflare/vite-plugin");
  return {
    server: { host: "127.0.0.1" },
    plugins: [
      vinext(),
      cloudflare({ viteEnvironment:{ name:"rsc", childEnvironments:["ssr"] },
        inspectorPort:false,
        config: {
          main:"./worker/index.ts",
          compatibility_flags:["nodejs_compat"],
          d1_databases:[{binding:"DB",database_name:"planets-local",database_id:"00000000-0000-4000-8000-000000000000"}],
        },
      }),
    ],
  };
});
