from datetime import time


def check_in_status(check_in_time):

    if check_in_time <= time(9, 0):
        return "Present"

    elif check_in_time <= time(9, 30):
        return "Late"

    else:
        return "Half Day"


def check_out_status(working_hours):

    if working_hours >= 8:
        return "Full Day"

    elif working_hours >= 4:
        return "Half Day"

    else:
        return "Early Leave"