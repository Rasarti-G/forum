// In-memory database using JSON files
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '.');

const readData = (fileName) => {
  try {
    const filePath = path.join(dbPath, fileName);
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

const writeData = (fileName, data) => {
  const filePath = path.join(dbPath, fileName);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

module.exports = { readData, writeData };
