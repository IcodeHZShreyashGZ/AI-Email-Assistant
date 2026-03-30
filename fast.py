from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib

# 1. Initialize the FastAPI app
app = FastAPI(
    title="AI Email Assistant API",
    description="Classifies email intent and predicts priority.",
    version="1.0.0"
)

# 2. Setup CORS (Crucial for connecting your Next.js frontend later)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace "*" with your Vercel domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Load the Machine Learning Assets
# We load these once when the server starts to keep API responses lightning fast
print("Loading ML models into memory...")
try:
    vectorizer = joblib.load('tfidf_vectorizer.joblib')
    intent_model = joblib.load('email_intent_model.joblib')
    priority_model = joblib.load('email_priority_model.joblib')
    print("Models loaded successfully!")
except Exception as e:
    print(f"Error loading models: {e}")
    print("Ensure the .joblib files are in the same directory as main.py")

# 4. Define the Data Schema (What the frontend will send us)
from typing import Optional # Add this to your imports at the top

# 4. Define the Data Schema (Bulletproofed for real data)
class EmailRequest(BaseModel):
    subject: Optional[str] = ""
    body: Optional[str] = ""

# 5. Define the Prediction Endpoint
@app.post("/classify-email")
async def classify_email(email: EmailRequest):
    try:
        # Combine subject and body for the model to read
        full_text = f"{email.subject} {email.body}"
        
        # Transform the text into numbers using our saved vectorizer
        text_vectorized = vectorizer.transform([full_text])
        
        # Make predictions
        predicted_intent = intent_model.predict(text_vectorized)[0]
        predicted_priority = int(priority_model.predict(text_vectorized)[0])
        
        # Return the structured JSON response to the frontend
        return {
            "status": "success",
            "data": {
                "intent": predicted_intent,
                "priority_score": predicted_priority,
                "original_text_length": len(full_text)
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 6. A simple health check endpoint
@app.get("/")
async def root():
    return {"message": "AI Email Assistant API is running!"}