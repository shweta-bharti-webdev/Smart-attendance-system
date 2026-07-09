"""
import os


def verify_employee(employee_id, image_path):
    import numpy as np

    from app.ai.face_encoding import generate_face_embedding
    from app.ai.face_match import compare_embeddings

    embedding_file = f"storage/faces/{employee_id}/embedding.npy"

    if not os.path.exists(embedding_file):
        return False

    stored_embedding = np.load(embedding_file)

    live_embedding = generate_face_embedding(image_path)

    if live_embedding is None:
        return False

    return compare_embeddings(
        stored_embedding,
        live_embedding
    )
"""

import os
import numpy as np

def verify_employee(employee_id, image_path):
    from app.ai.face_encoding import generate_face_embedding
    from app.ai.face_match import compare_embeddings

    embedding_file = f"storage/faces/{employee_id}/embedding.npy"

    print("Employee:", employee_id)
    print("Embedding file:", embedding_file)

    if not os.path.exists(embedding_file):
        print("Embedding file NOT found")
        return False

    print("Embedding file found")

    stored_embedding = np.load(embedding_file)

    print("Stored embedding shape:", stored_embedding.shape)

    live_embedding = generate_face_embedding(image_path)

    if live_embedding is None:
        print("Live embedding generation failed")
        return False

    print("Live embedding shape:", live_embedding.shape)

    result = compare_embeddings(
        stored_embedding,
        live_embedding
    )

    print("Compare result:", result)

    return result