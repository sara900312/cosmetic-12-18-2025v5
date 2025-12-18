import * as tf from '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';
import * as nsfwjs from 'nsfwjs';
import * as faceapi from '@vladmandic/face-api';
import Tesseract from 'tesseract.js';

let nsfwModel = null;
let faceApiModelsLoaded = false;

const NSFW_THRESHOLD = 0.40; // 40% probability threshold for Porn, Hentai, Sexy

// Cosmetic product keywords (English & Arabic)
const COSMETIC_KEYWORDS = [
  'shampoo',
  'hair',
  'color',
  'beauty',
  'cream',
  'serum',
  'cosmetic',
  'lotion',
  'moisturizer',
  'face',
  'skincare',
  'makeup',
  'dye',
  'treatment',
  'صبغة',
  'تجميل',
  'شامبو',
  'عناية',
  'كريم',
  'لوشن',
  'سيروم',
  'جمال',
  'مستحضرات',
  'وجه',
  'بشرة',
  'حناء',
  'ماسك'
];

/**
 * Load NSFW model
 */
const loadNSFWModel = async () => {
  if (nsfwModel) return nsfwModel;
  try {
    nsfwModel = await nsfwjs.load();
    return nsfwModel;
  } catch (error) {
    console.error('Error loading NSFW model:', error);
    return null;
  }
};

/**
 * Load face-api.js models
 */
const loadFaceApiModels = async () => {
  if (faceApiModelsLoaded) return true;
  try {
    const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
    ]);
    faceApiModelsLoaded = true;
    return true;
  } catch (error) {
    console.error('Error loading face-api models:', error);
    return false;
  }
};

/**
 * Convert File to HTMLImageElement
 */
const fileToImage = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Convert File to Canvas for OCR
 */
const fileToCanvas = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        resolve(canvas);
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Check for human faces using face-api.js
 */
const checkForFaces = async (image) => {
  try {
    const detection = await faceapi.detectAllFaces(
      image,
      new faceapi.TinyFaceDetectorOptions()
    );
    return detection.length > 0;
  } catch (error) {
    console.error('Error in face detection:', error);
    return false;
  }
};

/**
 * Check for NSFW content using NSFWJS
 */
const checkForNSFWContent = async (image) => {
  try {
    const predictions = await nsfwModel.classify(image);

    const isNSFW = predictions.some((prediction) => {
      const isBadCategory =
        prediction.className === 'Porn' ||
        prediction.className === 'Hentai' ||
        prediction.className === 'Sexy';

      return isBadCategory && prediction.probability > NSFW_THRESHOLD;
    });

    return isNSFW;
  } catch (error) {
    console.error('Error in NSFW classification:', error);
    return false;
  }
};

/**
 * Check if image contains cosmetic product keywords using OCR
 */
const isProductBox = async (canvas) => {
  try {
    const result = await Tesseract.recognize(canvas, 'eng');
    const text = result.data.text.toLowerCase();

    return COSMETIC_KEYWORDS.some((word) => text.includes(word.toLowerCase()));
  } catch (error) {
    console.warn('OCR recognition error:', error);
    return false;
  }
};

/**
 * Main validation function with cosmetic packaging rules
 *
 * Rules:
 * 1. If image contains sexual content → REJECT
 * 2. If no faces detected → ACCEPT
 * 3. If faces detected:
 *    - Check if it's a product box with cosmetic keywords → ACCEPT
 *    - Otherwise → REJECT
 */
export const validateImageClientSide = async (file) => {
  try {
    // Load models in parallel
    const [_, modelsLoaded] = await Promise.all([
      loadNSFWModel(),
      loadFaceApiModels(),
    ]);

    if (!modelsLoaded) {
      console.warn('Models failed to load, skipping validation');
      return 'ACCEPT';
    }

    // Convert file to image
    const image = await fileToImage(file);

    // First priority: Check for NSFW content (reject immediately if found)
    const hasNSFW = await checkForNSFWContent(image);
    if (hasNSFW) {
      return 'REJECT';
    }

    // Check for faces
    const hasFaces = await checkForFaces(image);

    // If no faces → always accept
    if (!hasFaces) {
      return 'ACCEPT';
    }

    // If faces detected, check if it's a cosmetic product box
    const canvas = await fileToCanvas(file);
    const isCosmetic = await isProductBox(canvas);

    if (isCosmetic) {
      return 'ACCEPT';
    }

    // Face detected but not a cosmetic product box → reject
    return 'REJECT';
  } catch (error) {
    console.error('Image validation error:', error);
    return 'ACCEPT'; // Default to allowing if validation fails
  }
};

/**
 * Clean up TensorFlow resources
 */
export const cleanupValidation = () => {
  tf.disposeVariables();
};
