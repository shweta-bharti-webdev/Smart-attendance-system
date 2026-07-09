from math import radians
from math import sin
from math import cos
from math import sqrt
from math import atan2

from app.config import (
    OFFICE_LATITUDE,
    OFFICE_LONGITUDE,
    OFFICE_RADIUS
)

def verify_location(latitude, longitude):

    print("Office Latitude :", OFFICE_LATITUDE)
    print("Office Longitude:", OFFICE_LONGITUDE)

    print("User Latitude   :", latitude)
    print("User Longitude  :", longitude)

    R = 6371000

    lat1 = radians(OFFICE_LATITUDE)
    lon1 = radians(OFFICE_LONGITUDE)

    lat2 = radians(latitude)
    lon2 = radians(longitude)

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = (
        sin(dlat / 2) ** 2
        + cos(lat1) * cos(lat2) * sin(dlon / 2) ** 2
    )

    c = 2 * atan2(sqrt(a), sqrt(1 - a))

    distance = R * c

    print("Distance from office:", distance, "meters")
    print("Allowed Radius:", OFFICE_RADIUS)

    return distance <= OFFICE_RADIUS