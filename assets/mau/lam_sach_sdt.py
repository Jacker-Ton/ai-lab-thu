"""Chuẩn hoá số điện thoại Việt Nam về 10 số. Chạy: python3 lam_sach_sdt.py "912 345 678" """
import re
import sys


def lam_sach(so):
    so = re.sub(r"\D", "", so)
    if so.startswith("84") and len(so) == 11:
        so = "0" + so[2:]
    elif len(so) == 9:
        so = "0" + so
    return so if re.fullmatch(r"0\d{9}", so) else "CẦN KIỂM LẠI"


if __name__ == "__main__":
    for so in sys.argv[1:]:
        print(so, "->", lam_sach(so))
