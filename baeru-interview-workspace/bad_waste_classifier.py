# BAD PYTHON AI SCRIPT (intentionally problematic)

import sys
import cv2
import torch

# Heavy model is downloaded at import time every run – slow & fragile
model = torch.hub.load('ultralytics/yolov5', 'yolov5s', trust_repo=True)

def main():
    # Assumes first CLI argument exists – no validation
    img_path = sys.argv[1]

    # OpenCV will return None silently if path is wrong
    img = cv2.imread(img_path)

    # No check for img == None, will throw inside model
    results = model(img)

    # Prints raw tensor – hard to consume
    print(results.xyxy[0])

if __name__ == '__main__':
    main()
