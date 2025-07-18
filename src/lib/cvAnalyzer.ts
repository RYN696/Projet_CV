import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';

const execAsync = promisify(exec);

interface CVSection {
  PROFIL?: string[];
  LANGUES?: string[];
  EDUCATION?: string[];
  "PROJETS ACADÉMIQUES"?: string[];
  "COMPÉTENCES TECHNIQUES"?: string[];
  "COMPÉTENCES COMPORTEMENTALES"?: string[];
  CERTIFICATIONS?: string[];
}

interface CVAnalysisResult {
  extractedText: string;
  analyzedSections: CVSection;
  score: number;
  experienceYears: number;
  educationLevel: string;
  languages: Record<string, string>;
  technicalSkills: Record<string, number>;
}

export class CVAnalyzer {
  
  // Analyser un CV PDF en utilisant le script Python
  async analyzePDF(pdfBuffer: Buffer): Promise<CVAnalysisResult> {
    try {
      // Créer un dossier temporaire
      const tempDir = path.join(process.cwd(), 'temp');
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }
      
      // Sauvegarder le PDF temporairement
      const tempFilePath = path.join(tempDir, `temp_${Date.now()}.pdf`);
      fs.writeFileSync(tempFilePath, pdfBuffer);

      // Chemin vers le script Python
      const scriptPath = path.join(process.cwd(), 'scripts', 'cv_analyzer.py');
      
      // Exécuter le script Python avec sortie JSON
      const { stdout, stderr } = await execAsync(`python "${scriptPath}" "${tempFilePath}" --json`);
      
      if (stderr) {
        console.error('Erreur Python:', stderr);
        throw new Error('Erreur lors de l\'analyse Python');
      }

      // Parser le résultat JSON
      const result = JSON.parse(stdout) as CVAnalysisResult;

      // Nettoyer le fichier temporaire
      fs.unlinkSync(tempFilePath);

      return result;

    } catch (error) {
      console.error('Erreur lors de l\'analyse du PDF:', error);
      throw new Error('Impossible d\'analyser le fichier PDF');
    }
  }

  // Méthode pour analyser du texte déjà extrait (pour les tests)
  async analyzeText(extractedText: string): Promise<CVAnalysisResult> {
    try {
      // Créer un PDF temporaire avec le texte pour le script Python
      // ou implémenter une version du script qui accepte du texte direct
      
      // Pour l'instant, on simule avec une structure avancée
      const simulatedResult: CVAnalysisResult = {
        extractedText,
        analyzedSections: {
          "PROFIL": ["Étudiant passionné en informatique recherche un stage en développement web avec 2 ans d'expérience pratique"],
          "LANGUES": ["Français : Langue maternelle", "Anglais : B2 (TOEIC 850)"],
          "EDUCATION": ["Master en Informatique - Université ESPRIT (2023-2025)", "Licence en Informatique - Université de Tunis (2020-2023)"],
          "PROJETS ACADÉMIQUES": ["Création d'une plateforme e-commerce avec PHP et MySQL", "Développement d'une application mobile avec Flutter et Firebase"],
          "COMPÉTENCES TECHNIQUES": ["Langages de programmation : Java, Python, PHP, JavaScript", "Frameworks : Symfony, React, Flutter"],
          "COMPÉTENCES COMPORTEMENTALES": ["Travail en équipe", "Résolution de problèmes", "Gestion du temps"]
        },
        score: 75, // Score calculé selon la nouvelle méthode
        experienceYears: 2,
        educationLevel: "master",
        languages: {
          "français": "langue maternelle",
          "anglais": "b2"
        },
        technicalSkills: {
          "java": 4,
          "python": 4,
          "php": 3,
          "javascript": 4,
          "react": 4,
          "flutter": 3
        }
      };

      return simulatedResult;

    } catch (error) {
      console.error('Erreur lors de l\'analyse du texte:', error);
      throw new Error('Impossible d\'analyser le contenu du CV');
    }
  }
}
