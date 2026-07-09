_face_app = None


def _get_face_app():
    global _face_app
    if _face_app is None:
        import insightface

        app = insightface.app.FaceAnalysis(name="buffalo_l")
        app.prepare(ctx_id=0, det_size=(640, 640))
        _face_app = app
    return _face_app


def generate_face_embedding(image_path):
    import cv2

    image = cv2.imread(image_path)

    if image is None:
        return None

    faces = _get_face_app().get(image)
    print("Faces detected:", len(faces))

    if len(faces) != 1:
        return None
    

    print("Embedding generated")

    return faces[0].embedding
