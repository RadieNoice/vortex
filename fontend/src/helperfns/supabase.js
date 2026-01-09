import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// Fetch all face embeddings from the database
export async function getFaceEmbeddings() {
  const { data, error } = await supabase
    .from("face_embeddings")
    .select("user_id, embedding");

  if (error) {
    console.error("Error fetching embeddings:", error);
    throw error;
  }

  return data || [];
}

// Insert a new face embedding into the database
export async function insertFaceEmbedding(userId, embedding) {
  const { data, error } = await supabase
    .from("face_embeddings")
    .insert([
      {
        user_id: userId,
        embedding: embedding,
      },
    ])
    .select();

  if (error) {
    console.error("Error inserting embedding:", error);
    throw error;
  }

  return data;
}

export { supabase };
