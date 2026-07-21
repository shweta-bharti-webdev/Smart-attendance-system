import os
import shutil


def save_profile_photo(employee_id, image):

    folder = f"storage/profile_photos"

    os.makedirs(folder, exist_ok=True)

    extension = image.filename.split(".")[-1]

    file_path = f"{folder}/{employee_id}.{extension}"

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)

    return file_path