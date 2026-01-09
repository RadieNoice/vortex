from dotenv import load_dotenv
import os
import ast
load_dotenv()
from fastapi import FastAPI
from supabase import create_client
from scanner import image_to_embedding,jpeg_to_hex,cosine_similarity

app = FastAPI()

supabase = create_client(
    os.getenv("SUPABASE_URL"),
    os.getenv("SUPABASE_KEY")
)


from pydantic import BaseModel

class VerifyRequest(BaseModel):
    img_hex: str

response = supabase.table("face_embeddings") \
    .select("user_id, embedding") \
    .execute()

rows = response.data

user_embeddings = {
    row["user_id"]: [float(x) for x in ast.literal_eval(row["embedding"])]
    for row in rows
}


@app.get("/health")
def health():
    return {"status": "Supabase connected 🚀"}

@app.post("/verify")
def verify(data: VerifyRequest):
    img_hex = data.img_hex.replace(" ", "").replace("\n", "")

    # 2. Convert HEX STRING → BYTES  (THIS IS THE KEY LINE)
    image_bytes = bytes.fromhex(img_hex)
    query_embedding = image_to_embedding(image_bytes)

    best_user = -1
    best_score = 0.0
    THRESHOLD = 0.8   # tune this

    for user_id, db_embedding in user_embeddings.items():
        score = cosine_similarity(query_embedding, db_embedding)

        if score > best_score:
            best_score = score
            best_user = user_id

    if best_score < THRESHOLD:
        return {"user_id": -1, "score": best_score}

    return {"user_id": best_user, "score": best_score}