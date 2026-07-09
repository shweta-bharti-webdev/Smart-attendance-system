"""
def compare_embeddings(embedding1, embedding2, threshold=0.6):
    import numpy as np

    embedding1 = np.array(embedding1)
    embedding2 = np.array(embedding2)

    distance = np.linalg.norm(
        embedding1 - embedding2
    )

    return distance < threshold
"""
"""
def compare_embeddings(embedding1, embedding2, threshold=0.6):
    import numpy as np

    embedding1 = np.array(embedding1)
    embedding2 = np.array(embedding2)

    distance = np.linalg.norm(
        embedding1 - embedding2
    )

    print("Distance =", distance)

    return distance < threshold
"""


def compare_embeddings(embedding1, embedding2, threshold=0.4):
    import numpy as np

    embedding1 = np.array(embedding1, dtype=np.float32)
    embedding2 = np.array(embedding2, dtype=np.float32)

    # Normalize both embeddings
    embedding1 = embedding1 / np.linalg.norm(embedding1)
    embedding2 = embedding2 / np.linalg.norm(embedding2)

    # Cosine similarity
    similarity = np.dot(embedding1, embedding2)

    print("Cosine Similarity =", similarity)

    return similarity > threshold