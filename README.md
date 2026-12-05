# Car Wash Service Register

A mobile-friendly web app for recording car wash visits. Each entry stores a serial number, car brand, registration number, any selected picture, and the phone's local date and time. The report can be printed or saved as a PDF from the browser's print screen.

## Features

- Choose any picture from the phone or take one with its camera. The app does not check whether the picture contains a car.
- Saves records and pictures in the current browser's local storage. Pictures are not uploaded.
- Prints all saved records, including their pictures, through the browser's Print / Save PDF option.
- Can be installed on a phone as a PWA when served from an HTTPS website.

## Run locally on a computer

1. Open this folder in VS Code.
2. Use the VS Code Live Server extension, or run a local static server from this folder:

   ```bash
   python -m http.server 8000
   ```

3. Open `http://localhost:8000` on the computer.

For installation on a phone, publish these app files to an HTTPS static host and open that HTTPS address on the phone. On Android, use the browser menu's **Install app** or **Add to Home screen**. On iPhone, open the page in Safari, tap **Share**, then **Add to Home Screen**.

## Save a PDF

Tap **Print / Save PDF**. In the print screen, choose **Save as PDF** (Android/desktop) or use the iPhone print/share flow to save the report as a PDF.

## Important notes

- This is a starter app for one phone/browser. Records are stored on that device and are not synced or backed up. Clearing the browser's site data can erase them.
- Large pictures can fill the browser's local storage. The app resizes selected pictures before saving them.
