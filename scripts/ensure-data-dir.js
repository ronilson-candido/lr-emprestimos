const fs = require('fs');
const path = require('path');

const dataDir = path.join(process.cwd(), 'data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log('✅ Pasta data criada com sucesso');
} else {
  console.log('✅ Pasta data já existe');
}