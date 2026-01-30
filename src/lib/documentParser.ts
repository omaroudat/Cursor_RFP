/**
 * Document Parser Module
 * Handles extraction of text content from PDF and DOCX files
 */

import mammoth from 'mammoth';
import pdf from 'pdf-parse';

export interface ParsedDocument {
  text: string;
  metadata: {
    fileName: string;
    fileType: 'pdf' | 'docx';
    pageCount?: number;
    wordCount: number;
    extractedAt: string;
  };
}

export interface ParseError {
  code: 'INVALID_FILE_TYPE' | 'PARSE_ERROR' | 'EMPTY_DOCUMENT';
  message: string;
}

/**
 * Extracts text from a PDF buffer
 */
async function parsePDF(buffer: Buffer, fileName: string): Promise<ParsedDocument> {
  try {
    const data = await pdf(buffer);
    
    if (!data.text || data.text.trim().length === 0) {
      throw { code: 'EMPTY_DOCUMENT', message: 'The PDF document appears to be empty or contains only images' };
    }

    return {
      text: cleanText(data.text),
      metadata: {
        fileName,
        fileType: 'pdf',
        pageCount: data.numpages,
        wordCount: countWords(data.text),
        extractedAt: new Date().toISOString(),
      },
    };
  } catch (error: any) {
    if (error.code) throw error;
    throw { code: 'PARSE_ERROR', message: `Failed to parse PDF: ${error.message}` };
  }
}

/**
 * Extracts text from a DOCX buffer
 */
async function parseDOCX(buffer: Buffer, fileName: string): Promise<ParsedDocument> {
  try {
    const result = await mammoth.extractRawText({ buffer });
    
    if (!result.value || result.value.trim().length === 0) {
      throw { code: 'EMPTY_DOCUMENT', message: 'The DOCX document appears to be empty' };
    }

    return {
      text: cleanText(result.value),
      metadata: {
        fileName,
        fileType: 'docx',
        wordCount: countWords(result.value),
        extractedAt: new Date().toISOString(),
      },
    };
  } catch (error: any) {
    if (error.code) throw error;
    throw { code: 'PARSE_ERROR', message: `Failed to parse DOCX: ${error.message}` };
  }
}

/**
 * Main function to parse a document based on its type
 */
export async function parseDocument(
  buffer: Buffer, 
  fileName: string
): Promise<ParsedDocument> {
  const extension = fileName.toLowerCase().split('.').pop();
  
  switch (extension) {
    case 'pdf':
      return parsePDF(buffer, fileName);
    case 'docx':
      return parseDOCX(buffer, fileName);
    default:
      throw { 
        code: 'INVALID_FILE_TYPE', 
        message: `Unsupported file type: .${extension}. Please upload PDF or DOCX files.` 
      } as ParseError;
  }
}

/**
 * Cleans extracted text by removing excessive whitespace and normalizing
 */
function cleanText(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

/**
 * Counts words in a text string (supports Latin and Arabic)
 */
function countWords(text: string): number {
  return text
    .split(/[\s\u200B-\u200D\uFEFF]+/)
    .filter(word => word.length > 0)
    .length;
}

/**
 * Validates file before parsing
 */
export function validateFile(
  fileName: string, 
  fileSize: number, 
  maxSizeMB: number = 20
): ParseError | null {
  const extension = fileName.toLowerCase().split('.').pop();
  const validExtensions = ['pdf', 'docx'];
  
  if (!extension || !validExtensions.includes(extension)) {
    return {
      code: 'INVALID_FILE_TYPE',
      message: `Invalid file type. Please upload PDF or DOCX files only.`,
    };
  }
  
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  if (fileSize > maxSizeBytes) {
    return {
      code: 'PARSE_ERROR',
      message: `File size exceeds ${maxSizeMB}MB limit.`,
    };
  }
  
  return null;
}
