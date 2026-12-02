/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Enquiry endpoint URL (see src/lib/enquiry.ts). Unset: the dialog reports that enquiries can't be sent yet. */
  readonly VITE_ENQUIRY_ENDPOINT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
