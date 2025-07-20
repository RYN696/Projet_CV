import sys
import os
from pathlib import Path
import pdfplumber
import re
from typing import Dict, List
import json
import io
sys.stdout = io.TextIOWrapper(sys.stdout.detach(), encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.detach(), encoding='utf-8')


def extract_text_from_pdf(pdf_path):
    try:
        if not os.path.exists(pdf_path):
            print(f"Erreur: Le fichier n'existe pas.")
            return None
            
        if not pdf_path.lower().endswith('.pdf'):
            print(f"Erreur: ce n'est pas un fichier PDF.")
            return None
        
        with pdfplumber.open(pdf_path) as pdf:
            if len(pdf.pages) == 0:
                print("Erreur: Le PDF ne contient aucune page.")
                return None
            
            full_text = ""
            for page_num, page in enumerate(pdf.pages):
                page_text = page.extract_text()
                
                if page_text and page_text.strip():
                    full_text += page_text + "\n"
                else:
                    print(f"ATTENTION: La page {page_num + 1} ne contient pas de texte extractible.")
            
            return full_text.strip()
            
    except Exception as e:
        print(f"Erreur lors de la lecture du PDF: {str(e)}")
        return None


def extract_experience_years(text: str) -> int:
    """Extraire le nombre d'années d'expérience du texte"""
    years_patterns = [
        r'(\d+)\s+an[s]?\s+d\'expérience',
        r'(\d+)\s+année[s]?\s+d\'expérience',
        r'expérience\s+de\s+(\d+)\s+an[s]?',
        r'(\d+)\s+an[s]?\s+en\s+tant\s+que',
        r'(\d+)\+\s+an[s]?\s+d\'expérience'
    ]
    
    max_years = 0
    text_lower = text.lower()
    
    for pattern in years_patterns:
        matches = re.findall(pattern, text_lower)
        for match in matches:
            try:
                years = int(match)
                max_years = max(max_years, years)
            except ValueError:
                continue
    
    return max_years


def extract_language_level(text: str) -> Dict[str, str]:
    """Extraire les niveaux de langues avec leur niveau"""
    languages = {}
    
    # Patterns pour détecter les langues et leurs niveaux
    language_patterns = {
        'français': r'français[:\s]*([a-c][1-2]|langue\s+maternelle|natif|courant|bilingue)',
        'francais': r'francais[:\s]*([a-c][1-2]|langue\s+maternelle|natif|courant|bilingue)',
        'anglais': r'anglais[:\s]*([a-c][1-2]|toeic[\s:]*(\d+)|toefl[\s:]*(\d+)|ielts[\s:]*(\d+\.?\d*)|courant|bilingue|intermédiaire|débutant)',
        'espagnol': r'espagnol[:\s]*([a-c][1-2]|courant|bilingue|intermédiaire|débutant)',
        'allemand': r'allemand[:\s]*([a-c][1-2]|courant|bilingue|intermédiaire|débutant)',
        'arabe': r'arabe[:\s]*([a-c][1-2]|langue\s+maternelle|natif|courant|bilingue)',
        'italien': r'italien[:\s]*([a-c][1-2]|courant|bilingue|intermédiaire|débutant)'
    }
    
    text_lower = text.lower()
    
    for lang, pattern in language_patterns.items():
        matches = re.findall(pattern, text_lower)
        if matches:
            level = matches[0]
            if isinstance(level, tuple):
                level = next((l for l in level if l), 'débutant')
            languages[lang] = level
    
    return languages


def extract_education_level(text: str) -> str:
    """Déterminer le niveau d'éducation le plus élevé"""
    education_hierarchy = {
        'doctorat': 8,
        'phd': 8,
        'master': 6,
        'ingénieur': 5,
        'licence': 4,
        'bachelor': 4,
        'bts': 3,
        'dut': 3,
        'baccalauréat': 2,
        'bac': 2
    }
    
    text_lower = text.lower()
    max_level = 0
    highest_education = 'aucun'
    
    for education, level in education_hierarchy.items():
        if education in text_lower:
            if level > max_level:
                max_level = level
                highest_education = education
    
    return highest_education


def extract_technical_skills_level(text: str) -> Dict[str, int]:
    """Évaluer le niveau des compétences techniques"""
    skills_score = {}
    text_lower = text.lower()
    
    # Langages de programmation (score selon popularité/demande)
    programming_languages = {
        'python': 4,
        'javascript': 4,
        'java': 4,
        'typescript': 3,
        'php': 3,
        'c++': 3,
        'c#': 3,
        'swift': 3,
        'kotlin': 3,
        'go': 3,
        'rust': 2,
        'scala': 2
    }
    
    # Frameworks (score selon popularité)
    frameworks = {
        'react': 4,
        'angular': 3,
        'vue': 3,
        'node.js': 4,
        'express': 3,
        'django': 3,
        'flask': 2,
        'spring': 3,
        'symfony': 2,
        'laravel': 3,
        'flutter': 3,
        'react native': 3
    }
    
  
    databases = {
        'mysql': 3,
        'postgresql': 3,
        'mongodb': 3,
        'oracle': 2,
        'sqlite': 2,
        'redis': 2,
        'elasticsearch': 2
    }
    
 
    cloud_tech = {
        'aws': 4,
        'azure': 3,
        'gcp': 3,
        'docker': 3,
        'kubernetes': 3,
        'jenkins': 2
    }
    
    all_skills = {**programming_languages, **frameworks, **databases, **cloud_tech}
    
    for skill, score in all_skills.items():
        if skill in text_lower:
            skills_score[skill] = score
    
    return skills_score


def calculate_advanced_score(cv_data: Dict[str, List[str]], extracted_text: str) -> int:
    """Calculer un score avancé basé sur la qualité des éléments"""
    score = 0
    

    experience_years = extract_experience_years(extracted_text)
    if experience_years >= 5:
        score += 30
    elif experience_years >= 3:
        score += 25
    elif experience_years >= 1:
        score += 15
    elif experience_years > 0:
        score += 10
    
 
    education_level = extract_education_level(extracted_text)
    education_scores = {
        'doctorat': 25, 'phd': 25,
        'master': 20, 'ingénieur': 20,
        'licence': 15, 'bachelor': 15,
        'bts': 10, 'dut': 10,
        'baccalauréat': 5, 'bac': 5
    }
    score += education_scores.get(education_level, 0)
    
  
    tech_skills = extract_technical_skills_level(extracted_text)
    tech_score = min(sum(tech_skills.values()), 20)
    score += tech_score
    
 
    languages = extract_language_level(extracted_text)
    language_score = 0
    level_scores = {
        'c2': 5, 'c1': 4, 'b2': 3, 'b1': 2, 'a2': 1, 'a1': 1,
        'bilingue': 5, 'courant': 4, 'intermédiaire': 2, 'débutant': 1,
        'langue maternelle': 5, 'natif': 5
    }
    
    for lang, level in languages.items():
        if 'toeic' in level.lower():
            toeic_match = re.search(r'(\d+)', level)
            if toeic_match:
                toeic_score = int(toeic_match.group(1))
                if toeic_score >= 900: language_score += 5
                elif toeic_score >= 750: language_score += 4
                elif toeic_score >= 600: language_score += 3
                elif toeic_score >= 450: language_score += 2
                else: language_score += 1
        else:
            language_score += level_scores.get(level.lower(), 1)
    
    score += min(language_score, 15)
    
 
    if "PROJETS ACADÉMIQUES" in cv_data:
        projects = cv_data["PROJETS ACADÉMIQUES"]
        project_score = 0
        for project in projects:
            
            if any(tech in project.lower() for tech in ['api', 'base de données', 'full-stack', 'microservices']):
                project_score += 3
            elif any(tech in project.lower() for tech in ['web', 'mobile', 'application']):
                project_score += 2
            else:
                project_score += 1
        score += min(project_score, 10)
    
    return min(score, 100)


def analyze_cv_content(text: str) -> Dict[str, List[str]]:
    cv_sections = {
        "PROFIL": [],
        "LANGUES": [],
        "EDUCATION": [],
        "PROJETS ACADÉMIQUES": [],
        "COMPÉTENCES TECHNIQUES": [],
        "COMPÉTENCES COMPORTEMENTALES": [],
        "CERTIFICATIONS": []
    }
    
    lines = text.split('\n')
    
    for line in lines:
        line = line.strip()
        if not line or len(line) < 4:
            continue
        
        line_lower = line.lower()
        
        if (any(word in line_lower for word in ['actuellement', 'recherche', 'stage', 'expérience pratique', 'compétences', 'objectif', 'passionné']) and
            len(line) > 20 and not any(tech in line_lower for tech in ['java', 'python', 'php', 'html', 'css'])):
            cv_sections["PROFIL"].append(line)

        elif (any(lang in line_lower for lang in ['anglais', 'français', 'francais', 'espagnol', 'allemand', 'italien', 'arabe', 'chinois']) or
              any(level in line_lower for level in ['a1', 'a2', 'b1', 'b2', 'c1', 'c2', 'toeic', 'toefl', 'ielts', 'langue maternelle', 'courant', 'bilingue'])):
            cv_sections["LANGUES"].append(line)
        
        elif (any(educ in line_lower for educ in ['baccalauréat', 'licence', 'master', 'doctorat', 'diplôme', 'université', 'école', 'institut', 'cycle ingénieur', 'esprit']) and
              not any(tech in line_lower for tech in ['programmation', 'java', 'python', 'php', 'api', 'mysql', 'html', 'css', 'javascript']) and
              not any(contact in line for contact in ['@', '+216', '+33', 'énergétiques', 'intégration'])):
            cv_sections["EDUCATION"].append(line)
        

        elif (any(proj in line_lower for proj in ['création de', 'projet', 'application', 'plateforme', 'site web', 'développement']) and
              any(tech in line_lower for tech in ['php', 'html', 'javascript', 'java', 'python', 'flutter', 'symfony', 'mysql', 'css', 'api', 'firebase']) and
              not 'programmation' in line_lower):
            cv_sections["PROJETS ACADÉMIQUES"].append(line)

        elif (any(tech in line_lower for tech in ['langages de programmation', 'frameworks', 'programmation orientée objet', 'bases de données', 'mysql', 'oracle', 'firebase']) or
              ('langages' in line_lower and any(lang in line_lower for lang in ['c++', 'php', 'java', 'python', 'javascript'])) or
              ('gestion de bases' in line_lower) or
              ('poo' in line_lower)):
            cv_sections["COMPÉTENCES TECHNIQUES"].append(line)
    
        elif (any(soft in line_lower for soft in ['travail en équipe', 'résolution de problèmes', 'gestion du temps', 'communication', 'leadership', 'adaptabilité', 'créativité', 'autonomie', 'rigueur', 'organisation']) and
              not any(tech in line_lower for tech in ['java', 'python', 'php', 'html', 'css', 'mysql'])):
            cv_sections["COMPÉTENCES COMPORTEMENTALES"].append(line)
        
        elif (any(cert in line_lower for cert in ['certification', 'certificat', 'accréditation', 'licence professionnelle', 'titre professionnel']) and
              not any(educ in line_lower for educ in ['baccalauréat', 'université', 'école'])):
            cv_sections["CERTIFICATIONS"].append(line)
    
    
    cleaned_sections = {}
    for section, content in cv_sections.items():
        if content:
            filtered_content = []
            for item in content:
                item = item.strip()
                
                if (len(item) > 4 and 
                    item not in filtered_content and
                    not item.lower() in ['profil', 'langues', 'education', 'projets académiques', 'compétences techniques', 'compétences comportementales', 'certifications']):
                    filtered_content.append(item)
            
            if filtered_content:
                cleaned_sections[section] = filtered_content
    
    return cleaned_sections


def analyze_from_extracted_text(text: str) -> Dict:
    """Analyser un CV à partir de texte déjà extrait"""
    try:
        cv_data = analyze_cv_content(text)
        advanced_score = calculate_advanced_score(cv_data, text)
        
        return {
            "success": True,
            "extractedText": text,
            "analyzedSections": cv_data,
            "score": advanced_score,
            "experienceYears": extract_experience_years(text),
            "educationLevel": extract_education_level(text),
            "languages": extract_language_level(text),
            "technicalSkills": extract_technical_skills_level(text)
        }
    except Exception as e:
        return {
            "success": False,
            "error": f"Erreur lors de l'analyse: {str(e)}"
        }


def main():
    if len(sys.argv) < 2:
        print("Usage: python cv_analyzer.py <fichier.pdf> [--json] [--from-text <texte>]")
        sys.exit(1)
    
    
    if "--from-text" in sys.argv:
        text_index = sys.argv.index("--from-text") + 1
        if text_index >= len(sys.argv):
            print("Erreur: --from-text nécessite un texte")
            sys.exit(1)
        
        extracted_text = sys.argv[text_index]
        output_json = "--json" in sys.argv
        
        result = analyze_from_extracted_text(extracted_text)
        
        if not result.get("success", False):
            print(f"Erreur: {result.get('error')}")
            sys.exit(1)
        
        cv_data = result["analyzedSections"]
        advanced_score = result["score"]
        
        if output_json:
            print(json.dumps(result, ensure_ascii=False, indent=2))
        else:
            print(f"\nSCORE GLOBAL: {advanced_score}/100")
            print("="*70)
            
            for section, content in cv_data.items():
                print(f"\n{section}")
                print("-" * 70)
                
                for item in content:
                    if len(item) > 65:
                        words = item.split()
                        current_line = ""
                        for word in words:
                            if len(current_line + word) <= 65:
                                current_line += word + " "
                            else:
                                if current_line.strip():
                                    print(f"   • {current_line.strip()}")
                                    current_line = word + " "
                                else:
                                    print(f"   • {word}")
                                    current_line = ""
                        if current_line.strip():
                            print(f"   • {current_line.strip()}")
                    else:
                        print(f"   • {item}")
            
            print("\n" + "="*70)
        return
    
    
    pdf_path = sys.argv[1]
    output_json = "--json" in sys.argv
    
    extracted_text = extract_text_from_pdf(pdf_path)
    
    if extracted_text:
        cv_data = analyze_cv_content(extracted_text)
        advanced_score = calculate_advanced_score(cv_data, extracted_text)
        
        if output_json:
           
            result = {
                "extractedText": extracted_text,
                "analyzedSections": cv_data,
                "score": advanced_score,
                "experienceYears": extract_experience_years(extracted_text),
                "educationLevel": extract_education_level(extracted_text),
                "languages": extract_language_level(extracted_text),
                "technicalSkills": extract_technical_skills_level(extracted_text)
            }
            print(json.dumps(result, ensure_ascii=False, indent=2))
        else:
            
            print(f"\nSCORE GLOBAL: {advanced_score}/100")
            print("="*70)
            
            for section, content in cv_data.items():
                print(f"\n{section}")
                print("-" * 70)
                
                for item in content:
                    if len(item) > 65:
                        words = item.split()
                        current_line = ""
                        for word in words:
                            if len(current_line + word) <= 65:
                                current_line += word + " "
                            else:
                                if current_line.strip():
                                    print(f"   • {current_line.strip()}")
                                    current_line = word + " "
                                else:
                                    print(f"   • {word}")
                                    current_line = ""
                        if current_line.strip():
                            print(f"   • {current_line.strip()}")
                    else:
                        print(f"   • {item}")
            
            print("\n" + "="*70)
    else:
        sys.exit(1)


if __name__ == "__main__":
    main()
