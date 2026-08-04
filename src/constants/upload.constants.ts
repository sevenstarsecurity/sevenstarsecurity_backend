export const SUPPORTED_FOLDERS = [
  "clients",
  "leaders",
  "executive",
  "gallery",
  "branches",
  "staff",
  "vigilance",
  "settings",
  "documents",
  "backup",
] as const;

export type FolderName = (typeof SUPPORTED_FOLDERS)[number];

export const CLOUDINARY_FOLDER_MAP: Record<FolderName, string> = {
  clients: "sevenstar/clients",
  leaders: "sevenstar/leaders",
  executive: "sevenstar/executive",
  gallery: "sevenstar/gallery",
  branches: "sevenstar/branches",
  staff: "sevenstar/staff",
  vigilance: "sevenstar/vigilance",
  settings: "sevenstar/settings",
  documents: "sevenstar/documents",
  backup: "sevenstar/backup",
};

export const UPLOAD_CONSTANTS = {
  MAX_IMAGE_SIZE_BYTES: 5 * 1024 * 1024, // 5 MB
  MAX_PDF_SIZE_BYTES: 50 * 1024 * 1024, // 50 MB
  MAX_BATCH_UPLOAD_COUNT: 20,
  ALLOWED_IMAGE_TYPES: ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/svg+xml"],
  ALLOWED_DOC_TYPES: ["application/pdf"],
  ALLOWED_ALL_TYPES: [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/svg+xml",
    "application/pdf",
  ],
  ALLOWED_IMAGE_EXTENSIONS: ["jpg", "jpeg", "png", "webp", "svg"],
  ALLOWED_DOC_EXTENSIONS: ["pdf"],
} as const;
