const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const htmlPath = path.resolve(__dirname, 'Project_Report_PS-73-076.html');
const pdfPath = path.resolve(__dirname, 'Project_Report_PS-73-076.pdf');

console.log('Checking Edge executable at:', edgePath);
if (!fs.existsSync(edgePath)) {
  console.error('Edge executable not found at path');
  process.exit(1);
}

console.log('Converting HTML to PDF...');
const cmd = `"${edgePath}" --headless --disable-gpu --run-all-compositor-stages-before-draw --no-pdf-header-footer --print-to-pdf="${pdfPath}" "${htmlPath}"`;
execSync(cmd);

if (fs.existsSync(pdfPath)) {
  const stats = fs.statSync(pdfPath);
  console.log(`SUCCESS: PDF generated successfully at ${pdfPath} (${(stats.size / 1024).toFixed(2)} KB)`);
} else {
  console.error('PDF file was not created');
  process.exit(1);
}
