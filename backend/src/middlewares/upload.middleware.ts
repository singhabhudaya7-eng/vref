import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Request } from 'express';
import { v4 as uuidv4 } from 'uuid';

const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');

// Ensure upload subdirectories exist
['photos', 'documents', 'logos', 'resumes'].forEach((dir) => {
  const full = path.join(uploadDir, dir);
  if (!fs.existsSync(full)) fs.mkdirSync(full, { recursive: true });
});

const storage = multer.diskStorage({
  destination(req: Request, _file, cb) {
    const type = req.path.includes('photo') ? 'photos'
      : req.path.includes('document') ? 'documents'
      : req.path.includes('logo') ? 'logos'
      : req.path.includes('resume') ? 'resumes'
      : 'documents';
    cb(null, path.join(uploadDir, type));
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uuidv4()}${ext}`);
  },
});

const allowedMimes: Record<string, string[]> = {
  image: ['image/jpeg', 'image/png', 'image/webp'],
  document: ['application/pdf', 'image/jpeg', 'image/png'],
  any: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
};

function fileFilter(allowed: string[]) {
  return (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${file.mimetype} not allowed`));
    }
  };
}

const MAX_MB = Number(process.env.MAX_FILE_SIZE_MB || 10);

export const uploadPhoto = multer({
  storage,
  limits: { fileSize: MAX_MB * 1024 * 1024 },
  fileFilter: fileFilter(allowedMimes.image),
});

export const uploadDocument = multer({
  storage,
  limits: { fileSize: MAX_MB * 1024 * 1024 },
  fileFilter: fileFilter(allowedMimes.document),
});

export const uploadAny = multer({
  storage,
  limits: { fileSize: MAX_MB * 1024 * 1024 },
  fileFilter: fileFilter(allowedMimes.any),
});

export function getFileUrl(filePath: string): string {
  const rel = path.relative(uploadDir, filePath).replace(/\\/g, '/');
  return `/uploads/${rel}`;
}
