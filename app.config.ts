import { defineConfig } from "@solidjs/start/config";

export default defineConfig({
  middleware: "./src/middleware.ts",
  server: {
    preset: "node-server",
  },
  vite: {
    server: {
      // Allow requests from any hostname (needed for AWS load balancer)
      host: true, // Allow external connections
      allowedHosts: 'all', // Accept requests from any ALB hostname
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            // Vendor chunks only - disable feature chunking to avoid circular dependency issues
            if (id.includes("solid-icons")) {
              return "vendor-ui";
            }
            if (id.includes("zustand") || id.includes("immer")) {
              return "vendor-state";
            }

            // Temporarily disable feature-specific chunks to fix circular dependencies
            // if (id.includes("src/features/admin/")) {
            //   return "feature-admin";
            // }
            // if (id.includes("src/shared/components/collections/")) {
            //   return "feature-collections";
            // }
            // if (
            //   id.includes("src/shared/stores/") &&
            //   (id.includes("libraryStore") ||
            //     id.includes("queueStore") ||
            //     id.includes("listStore") ||
            //     id.includes("coreContentStore"))
            // ) {
            //   return "feature-stores";
            // }

            // Default: undefined means use default chunking strategy
            return undefined;
          },
        },
      },
    },
  },
});
