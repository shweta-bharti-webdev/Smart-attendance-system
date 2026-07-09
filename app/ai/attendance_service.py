import numpy as np


def compare_embeddings(stored_embedding, live_embedding):

    distance = np.linalg.norm(
        stored_embedding - live_embedding
    )

    if distance < 1.0:
        return True

    return False