const path = require('path');

function hasValidFileSignature(file) {
  const ext = path.extname(file.originalname).toLowerCase();
  const buffer = file.buffer;

  if (ext === '.pdf') {
    return buffer.subarray(0, 5).toString() === '%PDF-';
  }

  if (ext === '.png') {
    return buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A])
    );
  }

  if (ext === '.jpg' || ext === '.jpeg') {
    return buffer.length >= 3 &&
      buffer[0] === 0xFF &&
      buffer[1] === 0xD8 &&
      buffer[2] === 0xFF;
  }

  if (['.docx', '.pptx', '.xlsx'].includes(ext)) {
    return buffer.length >= 4 &&
      buffer[0] === 0x50 &&
      buffer[1] === 0x4B;
  }

  if (['.doc', '.ppt', '.xls'].includes(ext)) {
    return buffer.subarray(0, 8).equals(
      Buffer.from([0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1])
    );
  }

  if (ext === '.csv' || ext === '.txt') {
    return !buffer.includes(0);
  }

  return false;
}

function getSafeOriginalName(originalname) {
  return String(originalname || '')
    .replace(/\\/g, '/')
    .split('/')
    .pop()
    .replace(/[\u0000-\u001F]/g, '')
    .slice(0, 200);
}

module.exports = {
  hasValidFileSignature,
  getSafeOriginalName
};
