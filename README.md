# AI Email Assistant

An intelligent, full-stack inbox coordinator that uses Machine Learning to automatically classify incoming emails by **Intent** and calculate a **Priority Score** (1-5). Designed with a modern, dark-themed three-pane interface.

## Features

- **Real-Time Text Classification:** Uses a custom-trained Natural Language Processing (NLP) model to determine the core intent of an email (e.g., "System Outage", "Meeting Request", "Newsletter").
- **Priority Scoring:** Analyzes text urgency and assigns a priority level from 1 (Routine) to 5 (Critical Action Required).
- **Modern UI/UX:** Built with React and Tailwind CSS, featuring a responsive, glassmorphism-inspired "Slate & Indigo" dark theme.
- **Lightning Fast API:** Powered by FastAPI to serve scikit-learn machine learning models with minimal latency.

## Tech Stack

**Frontend**

- [Next.js](https://nextjs.org/) (React Framework)
- [Tailwind CSS](https://tailwindcss.com/) (Styling)

**Backend & Machine Learning**

- [FastAPI](https://fastapi.tiangolo.com/) (Python Web Server)
- [Scikit-Learn](https://scikit-learn.org/) (ML Library)
- TF-IDF Vectorization
- Logistic Regression (Intent Classification)
- Random Forest Classifier (Priority Scoring)

---

## Local Setup & Installation

To run this project locally, you will need to start both the Python backend and the Next.js frontend.

### 1. Backend Setup (FastAPI)

Ensure you have Python 3.8+ installed. Navigate to your backend directory (where `main.py` is located).

```bash
# Create a virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate

# Install required dependencies
pip install fastapi uvicorn pydantic joblib scikit-learn

# Start the local server
uvicorn main:app --reload
```
