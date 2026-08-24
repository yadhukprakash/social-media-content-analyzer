# Social Media Content Analyzer

A web app that extracts text from PDFs and scanned images, then suggests engagement improvements for social media posts.

## Features
- Drag-and-drop or file picker upload for PDF and image files
- PDF text extraction (preserves paragraph structure)
- OCR text extraction for scanned images
- Rule-based engagement suggestions (length, hashtags, CTA, emoji, questions)
- Loading states and error handling throughout

## Tech stack
React, TypeScript, Vite, pdfjs-dist, tesseract.js — fully client-side, no backend required.

## Running locally
npm install
npm run dev

## Live app
(https://social-media-content-analyzer-teal-five.vercel.app/)

## Approach
I built the Social Media Content Analyzer as a fully client-side React + TypeScript application, deliberately avoiding a backend to keep the architecture simple, fast to deploy, and free of API keys or server costs.

For document upload, I implemented a drag-and-drop zone alongside a standard file picker, supporting both PDF and image files. PDF text extraction uses pdfjs-dist, which parses PDF structure directly in the browser and preserves paragraph-level formatting by joining text per page. For scanned images, I used tesseract.js, a WebAssembly build of the Tesseract OCR engine that also runs entirely client-side, with a live progress indicator during recognition since OCR can take several seconds.

For engagement suggestions, I chose a rule-based approach over an ML/LLM call: independent checks for post length, question presence, hashtag count, call-to-action phrases, and emoji usage. This was a deliberate tradeoff — within an 8-hour budget, rule-based logic is fast to build, fully explainable, and has no external dependencies or failure modes, at the cost of being less sophisticated than a trained model.

Error handling covers unsupported file types, extraction failures, and empty results, each with user-facing messages rather than console errors. Loading states are shown for both PDF parsing and OCR progress.
