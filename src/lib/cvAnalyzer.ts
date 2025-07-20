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
  

  async analyzePDF(pdfBuffer: Buffer): Promise<CVAnalysisResult> {
    try {
      
      const tempDir = path.join(process.cwd(), 'temp');
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }
      
     
      const tempFilePath = path.join(tempDir, `temp_${Date.now()}.pdf`);
      fs.writeFileSync(tempFilePath, pdfBuffer);

      
      const scriptPath = path.join(process.cwd(), 'scripts', 'cv_analyzer.py');
      
      // Forcer l'encodage UTF-8 pour la commande Python
      const { stdout, stderr } = await execAsync(`python "${scriptPath}" "${tempFilePath}" --json`, {
        env: { ...process.env, PYTHONIOENCODING: 'utf-8' }
      });
      
      if (stderr) {
        console.error('Erreur Python:', stderr);
        throw new Error('Erreur lors de l\'analyse Python');
      }

     
      const result = JSON.parse(stdout) as CVAnalysisResult;

   
      fs.unlinkSync(tempFilePath);

      return result;

    } catch (error) {
      console.error('Erreur lors de l\'analyse du PDF:', error);
      throw new Error('Impossible d\'analyser le fichier PDF');
    }
  }


  async analyzeText(extractedText: string): Promise<CVAnalysisResult> {
    try {
      const scriptPath = path.join(process.cwd(), 'scripts', 'cv_analyzer.py');
      
      // Utiliser le script Python pour analyser le texte extrait avec encodage UTF-8
      const { stdout, stderr } = await execAsync(`python "${scriptPath}" dummy --from-text "${extractedText.replace(/"/g, '\\"')}" --json`, {
        env: { ...process.env, PYTHONIOENCODING: 'utf-8' }
      });
      
      if (stderr) {
        console.error('Erreur Python:', stderr);
        throw new Error('Erreur lors de l\'analyse Python');
      }

      // Parser le résultat JSON du script Python
      const result = JSON.parse(stdout) as CVAnalysisResult;

      return result;

    } catch (error) {
      console.error('Erreur lors de l\'analyse du texte:', error);
      throw new Error('Impossible d\'analyser le contenu du CV');
    }
  }
}
