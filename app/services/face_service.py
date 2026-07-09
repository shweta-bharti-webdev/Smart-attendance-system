import os
import shutil


BASE_FOLDER = "storage/faces"


def save_employee_face(employee_id, image):

    employee_folder = os.path.join(
        BASE_FOLDER,
        employee_id
    )

    os.makedirs(
        employee_folder,
        exist_ok=True
    )

    image_path = os.path.join(
        employee_folder,
        image.filename
    )

    with open(image_path, "wb") as buffer:
        shutil.copyfileobj(
            image.file,
            buffer
        )

    return image_path