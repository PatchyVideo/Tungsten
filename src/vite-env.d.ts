/// <reference types="vite/client" />
/// <reference types="vue-router/client" />

interface ImportMetaEnv {
  /** API base URL. Defaults to /be (same-origin reverse proxy). */
  readonly VITE_API_BASE?: string
}
