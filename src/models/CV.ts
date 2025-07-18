import mongoose from 'mongoose';

interface ICVSection {
  PROFIL?: string[];
  LANGUES?: string[];
  EDUCATION?: string[];
  "PROJETS ACADÉMIQUES"?: string[];
  "COMPÉTENCES TECHNIQUES"?: string[];
  "COMPÉTENCES COMPORTEMENTALES"?: string[];
  CERTIFICATIONS?: string[];
}

interface ICV {
  userId: mongoose.Types.ObjectId;
  filename: string;
  originalName: string;
  uploadDate: Date;
  extractedText: string;
  analyzedSections: ICVSection;
  score: number;
  status: 'pending' | 'analyzed' | 'error';
  fileSize: number;
  mimeType: string;
  adminNote?: string;
  // Nouvelles propriétés pour le scoring avancé
  experienceYears?: number;
  educationLevel?: string;
  languages?: Record<string, string>;
  technicalSkills?: Record<string, number>;
}

const CVSchema = new mongoose.Schema<ICV>({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  filename: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  uploadDate: {
    type: Date,
    default: Date.now
  },
  extractedText: {
    type: String,
    default: ''
  },
  analyzedSections: {
    type: Object,
    default: {}
  },
  score: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  status: {
    type: String,
    enum: ['pending', 'analyzed', 'error'],
    default: 'pending'
  },
  fileSize: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  adminNote: {
    type: String,
    default: ''
  },
  experienceYears: {
    type: Number,
    default: 0
  },
  educationLevel: {
    type: String,
    default: ''
  },
  languages: {
    type: Object,
    default: {}
  },
  technicalSkills: {
    type: Object,
    default: {}
  }
}, {
  timestamps: true
});

export default mongoose.models.CV || mongoose.model<ICV>('CV', CVSchema);
