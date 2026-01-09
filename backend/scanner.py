import cv2
import numpy as np
from insightface.app import FaceAnalysis
from dotenv import load_dotenv
import os
load_dotenv()
from supabase import create_client

supabase = create_client(
    os.getenv("SUPABASE_URL"),
    os.getenv("SUPABASE_KEY")
)


app = FaceAnalysis(name="buffalo_l")
app.prepare(ctx_id=0, det_size=(640, 640))

#image to embeddings
def image_to_embedding(image_bytes: bytes) -> list[float]:
    # Decode image bytes to OpenCV format
    np_img = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(np_img, cv2.IMREAD_COLOR)

    if img is None:
        raise ValueError("Invalid image")

    faces = app.get(img)

    if len(faces) == 0:
        raise ValueError("No face detected")

    # Take the largest / first face
    embedding = faces[0].embedding  # numpy array

    # Normalize (IMPORTANT)
    embedding = embedding / np.linalg.norm(embedding)

    return embedding.tolist()


#Hex to jpeg
def hex_to_jpeg(hex_string: str, output_path: str):
    # Remove spaces / newlines if any
    hex_string = hex_string.replace(" ", "").replace("\n", "")

    image_bytes = bytes.fromhex(hex_string)

    with open(output_path, "wb") as f:
        f.write(image_bytes)


#jpeg to hex
def jpeg_to_hex(image_path: str) -> str:
    with open(image_path, "rb") as f:
        image_bytes = f.read()
    return image_bytes.hex()


import numpy as np

def cosine_similarity(a, b):
    a = np.array(a)
    b = np.array(b)
    return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))


# image_path = r"D:\Desktop\me.jpeg"

# with open(image_path, "rb") as f:
#     image_bytes = f.read()

# embedding = image_to_embedding(image_bytes)
# embedding_floats = [float(x) for x in embedding]

# import uuid

# user_id = str(uuid.uuid4())

# supabase.table("face_embeddings").insert({
#     "user_id": user_id,
#     "embedding": embedding_floats
# }).execute()
# print(embedding)