import os


def create_employee_embedding(employee_id):
    import numpy as np

    from app.ai.face_encoding import generate_face_embedding

    folder = f"storage/faces/{employee_id}"

    embeddings = []

    for image_name in os.listdir(folder):

        image_path = os.path.join(
            folder,
            image_name
        )

        if not image_name.lower().endswith((".jpg", ".jpeg", ".png")):
            continue

        embedding = generate_face_embedding(
            image_path
        )

        if embedding is not None:
            embeddings.append(
                embedding
            )

    if len(embeddings) == 0:
        return False

    average_embedding = np.mean(
        embeddings,
        axis=0
    )

    save_path = os.path.join(
        folder,
        "embedding.npy"
    )

    np.save(
        save_path,
        average_embedding
    )

    return True
