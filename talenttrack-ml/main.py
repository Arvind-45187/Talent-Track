from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from typing import List, Optional
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import re
import math
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="TalentTrack ML Intelligence Engine")

class ScoreRequest(BaseModel):
    resume_text: str
    job_description: str
    required_skills: List[str]

class ScoreResponse(BaseModel):
    match_percentage: int
    skill_match: int
    content_similarity: int
    matched_skills: List[str]
    missing_skills: List[str]
    explanation: str

@app.post("/predict-score", response_model=ScoreResponse)
async def predict_score(req: ScoreRequest):
    try:
        resume_clean = clean_text(req.resume_text)
        job_clean = clean_text(req.job_description)
        skills_clean = [clean_text(s) for s in req.required_skills]

        # 1. Skill Matching (Exact & Fuzzy - weighted heavily)
        matched_skills = []
        missing_skills = []

        for skill in skills_clean:
            # Word boundary regex to avoid partial matches like "Java" in "Javascript"
            if re.search(r'\b' + re.escape(skill) + r'\b', resume_clean):
                matched_skills.append(req.required_skills[skills_clean.index(skill)])
            else:
                missing_skills.append(req.required_skills[skills_clean.index(skill)])
        
        skill_score = 0
        if skills_clean:
            skill_score = (len(matched_skills) / len(skills_clean)) * 100
        else:
            skill_score = 100 # No skills required -> perfect match

        # 2. Semantic Context Matching (TF-IDF Cosine Similarity)
        # Combine Job Description + Skills for richer context
        job_corpus = job_clean + " " + " ".join(skills_clean)
        documents = [job_corpus, resume_clean]

        tfidf_vectorizer = TfidfVectorizer(stop_words='english')
        tfidf_matrix = tfidf_vectorizer.fit_transform(documents)
        
        # Calculate Cosine Similarity between Job (0) and Resume (1)
        similarity_score = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0] * 100
        
        # Normalize similarity (it can be low even for good matches due to length diff)
        # Apply a sigmoid-like boost for values > 10%
        if similarity_score > 10:
            similarity_score = min(100, similarity_score * 1.5 + 20)

        # 3. Final Weighted Score Calculation
        # Skill Match: 60% weight (Critical for ATS)
        # Content Similarity: 40% weight (Good for relevance)
        final_score = (skill_score * 0.6) + (similarity_score * 0.4)
        
        explanation = generate_explanation(final_score, missing_skills)

        return {
            "match_percentage": round(final_score),
            "skill_match": round(skill_score),
            "content_similarity": round(similarity_score),
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "explanation": explanation
        }

    except Exception as e:
        logger.error(f"Error in scoring: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

def clean_text(text: str) -> str:
    if not text: return ""
    text = text.lower()
    text = re.sub(r'[^a-z0-9\s\+\#]', ' ', text) # Keep +, # for C++, C#
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def generate_explanation(score, missing):
    if score >= 85:
        return "Excellent Match! High semantic alignment and strong skill coverage."
    elif score >= 70:
        if not missing:
            return "Good profile match despite some semantic differences."
        return f"Strong potential, but missing key skills: {', '.join(missing[:2])}."
    elif score >= 50:
        return f"Moderate fit. Consider gaining experience in: {', '.join(missing[:3])}."
    else:
        return f"Low match. Significant skill gaps identified: {', '.join(missing[:3])}."

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
